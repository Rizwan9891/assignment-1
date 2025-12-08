import mongoose from "mongoose";
import CourseModel from "./course.model.js";
import CategoryModel from "../category/category.model.js";
import SubCategoryModel from "../subCategory/subCategory.model.js";
import { validateCourseRelations } from '../../middlewares/validateCourseRelations.js';

export const createCourse = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { title, description, categoryIds = [], subCategoryIds = [] } = req.body;

        if (!title || !Array.isArray(categoryIds) || categoryIds.length === 0) {
            session.endSession();
            return res.status(400).json({
                success: false,
                message: "title and at least one categoryId are required",
            });
        }

        const categoryIdList = categoryIds.map((c) => c.categoryId);
        const subCategoryIdList = subCategoryIds.map((s) => s.subCategoryId);

        await session.withTransaction(async () => {
            const categories = await CategoryModel.find({
                categoryId: { $in: categoryIdList },
                isDeleted: false,
            }).session(session);

            if (categories.length !== categoryIdList.length) {
                throw new Error("Some categories do not exist or are deleted");
            }

            let subCategories = [];
            if (subCategoryIdList.length > 0) {
                subCategories = await SubCategoryModel.find({
                    subCategoryId: { $in: subCategoryIdList },
                    isDeleted: false,
                })
                    .select("subCategoryId categoryId subCategoryName")
                    .session(session);

                if (subCategories.length !== subCategoryIdList.length) {
                    throw new Error("Some subCategories do not exist or are deleted");
                }

                const categoryIdStrings = categoryIdList.map((id) => id.toString());

                for (const sub of subCategories) {
                    if (!categoryIdStrings.includes(sub.categoryId.toString())) {
                        throw new Error(
                            `SubCategory ${sub.subCategoryId} does not belong to selected categories`
                        );
                    }
                }
            }

            await CourseModel.create(
                [
                    {
                        title: title.trim(),
                        description,
                        categoryIds,
                        subCategoryIds,
                    },
                ],
                { session }
            );
        });

        session.endSession();

        return res.status(201).json({
            success: true,
            message: "Course created successfully",
        });
    } catch (err) {
        session.endSession();
        return res.status(400).json({
            success: false,
            message: err.message || "Failed to create course",
        });
    }
};

export const getCourses = async (req, res) => {
    try {
        let {
            page = 1,
            limit = 10,
            sortBy = 'createdAt',
            sortOrder = 'desc',
            search,
            categoryId,
            subCategoryId
        } = req.query;

        page = parseInt(page, 10);
        limit = parseInt(limit, 10);

        const match = { isDeleted: false };

        if (search) {
            match.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        if (categoryId) {
            match['categoryIds.categoryId'] = new mongoose.Types.ObjectId(categoryId);
        }

        if (subCategoryId) {
            match['subCategoryIds.subCategoryId'] = new mongoose.Types.ObjectId(subCategoryId);
        }

        const sortDirection = sortOrder === 'asc' ? 1 : -1;
        const sort = { [sortBy]: sortDirection };

        const pipeline = [
            { $match: match },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'categoryIds.categoryId',
                    foreignField: 'categoryId',
                    as: 'categories'
                }
            },
            {
                $lookup: {
                    from: 'subcategories',
                    localField: 'subCategoryIds.subCategoryId',
                    foreignField: 'subCategoryId',
                    as: 'subCategories'
                }
            },
            { $sort: sort },
            {
                $project: {
                    categoryIds: 0,
                    subCategoryIds: 0,
                    __v: 0
                }
            },
            {
                $facet: {
                    metadata: [{ $count: 'total' }],
                    data: [
                        { $skip: (page - 1) * limit },
                        { $limit: limit }
                    ]
                }
            }
        ];

        const result = await CourseModel.aggregate(pipeline);
        const total = result[0]?.metadata[0]?.total || 0;

        return res.json({
            success: true,
            message: 'Course has been found successfully!',
            data: result[0].data,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit) || 1
            }
        });
    } catch (err) {
        console.error('Get Courses Error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const getCourseById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid courseId' });
        }

        const courseId = new mongoose.Types.ObjectId(id);

        const result = await CourseModel.aggregate([
            {
                $match: {
                    courseId,
                    isDeleted: false
                }
            },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'categoryIds.categoryId',
                    foreignField: 'categoryId',
                    as: 'categories'
                }
            },
            {
                $lookup: {
                    from: 'subcategories',
                    localField: 'subCategoryIds.subCategoryId',
                    foreignField: 'subCategoryId',
                    as: 'subCategories'
                }
            },
            {
                $project: {
                    categoryIds: 0,
                    subCategoryIds: 0,
                    __v: 0,
                }
            }
        ]);

        if (!result.length) {
            return res.status(404).json({ success: false, message: 'Course not found' });
        }

        return res.json({
            success: true,
            message: 'Course has been found successfully!',
            data: result[0]
        });
    } catch (err) {
        console.error('Get Course Error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const updateCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, categoryIds, subCategoryIds } = req.body;

        const course = await CourseModel.findOne({
            courseId: id,
            isDeleted: false,
        });

        if (!course) {
            return res.status(404).json({ success: false, message: "Course not found" });
        }

        let newCatIds;
        if (Array.isArray(categoryIds)) {
            newCatIds = categoryIds.map((item) =>
                typeof item === "string" ? item : item.categoryId
            );
        } else {
            newCatIds = course.categoryIds.map((c) => c.categoryId.toString());
        }

        let newSubIds;
        if (Array.isArray(subCategoryIds)) {
            newSubIds = subCategoryIds.map((item) =>
                typeof item === "string" ? item : item.subCategoryId
            );
        } else {
            newSubIds = course.subCategoryIds.map((s) => s.subCategoryId.toString());
        }

        if (!newCatIds.length) {
            return res.status(400).json({ success: false, message: "At least one categoryId is required" });
        }

        if (!newCatIds.every((val) => mongoose.isValidObjectId(val))) {
            return res.status(400).json({ success: false, message: "Invalid categoryId" });
        }

        if (newSubIds.length && !newSubIds.every((val) => mongoose.isValidObjectId(val))) {
            return res.status(400).json({ success: false, message: "Invalid subCategoryId" });
        }

        const validation = await validateCourseRelations(newCatIds, newSubIds);
        if (!validation.ok) {
            return res.status(400).json({ success: false, message: validation.message });
        }

        if (title) course.title = title;
        if (description !== undefined) course.description = description;

        course.categoryIds = newCatIds.map((val) => ({ categoryId: val }));
        course.subCategoryIds = newSubIds.map((val) => ({ subCategoryId: val }));

        await course.save();

        return res.json({ success: true, message: "Course has been updated successfully!", data: course });
    } catch (err) {
        console.error("Update Course Error:", err);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const course = await CourseModel.findOne({ courseId: id, isDeleted: false, });
        if (!course) {
            return res.status(404).json({ success: false, message: "Course not found" });
        }

        course.isDeleted = true;
        await course.save();

        return res.json({ success: true, message: "Course deleted successfully" });
    } catch (err) {
        console.error('Delete Course Error:', err);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};