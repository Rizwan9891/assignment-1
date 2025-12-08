import mongoose from 'mongoose';
import CategoryModel from '../category/category.model.js';
import SubCategoryModel from './subCategory.model.js';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const createSubCategory = async (req, res) => {
    try {
        const { subCategoryName, description, categoryId } = req.body;

        if (!subCategoryName || !categoryId) {
            return res.status(400).json({
                success: false,
                message: 'subCategoryName and categoryId are required',
            });
        }

        if (!isValidObjectId(categoryId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid categoryId',
            });
        }

        const category = await CategoryModel.findOne({
            categoryId: categoryId,
            isDeleted: false,
        });

        if (!category) {
            return res.status(400).json({
                success: false,
                message: 'Category does not exist or is deleted',
            });
        }

        const exists = await SubCategoryModel.findOne({
            subCategoryName: subCategoryName.trim(),
            categoryId,
            isDeleted: false,
        });

        if (exists) {
            return res.status(409).json({
                success: false,
                message: 'SubCategory already exists under this category',
            });
        }

        const subCategory = await SubCategoryModel.create({
            subCategoryName: subCategoryName.trim(),
            description,
            categoryId,
        });

        return res.status(201).json({
            success: true,
            message: 'SubCategory has been created successfully',
            data: subCategory,
        });
    } catch (err) {
        console.error('Create SubCategory Error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const getSubCategories = async (req, res) => {
    try {
        let {
            page = 1,
            limit = 10,
            sortBy = 'createdAt',
            sortOrder = 'desc',
            search,
            categoryId,
        } = req.query;

        page = parseInt(page, 10) || 1;
        limit = parseInt(limit, 10) || 10;

        const match = { isDeleted: false };

        if (categoryId) {
            match.categoryId = new mongoose.Types.ObjectId(categoryId);
        }

        if (search) {
            match.$or = [
                { subCategoryName: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ];
        }

        const sortDirection = sortOrder === 'asc' ? 1 : -1;
        const sort = { [sortBy]: sortDirection };

        const pipeline = [
            { $match: match },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'categoryId',
                    foreignField: 'categoryId',
                    as: 'category',
                },
            },
            { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
            { $sort: sort },
            {
                $facet: {
                    metadata: [{ $count: 'total' }],
                    data: [
                        { $skip: (page - 1) * limit },
                        { $limit: limit },
                    ],
                },
            },
        ];

        const result = await SubCategoryModel.aggregate(pipeline);
        const metadata = result[0]?.metadata?.[0] || { total: 0 };
        const data = result[0]?.data || [];

        return res.json({
            success: true,
            message: 'SubCategory has been found successfully',
            data,
            pagination: {
                total: metadata.total,
                page,
                limit,
                totalPages: metadata.total ? Math.ceil(metadata.total / limit) : 1,
            },
        });
    } catch (err) {
        console.error('Get SubCategories Error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const getSubCategoryById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid subCategoryId' });
        }

        const subCategory = await SubCategoryModel.findOne({
            subCategoryId: id,
            isDeleted: false,
        }).populate('categoryId');

        if (!subCategory) {
            return res.status(404).json({ success: false, message: 'SubCategory not found' });
        }

        return res.json({ success: true, message: 'SubCategory has been found successfully', data: subCategory });
    } catch (err) {
        console.error('Get SubCategory Error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const updateSubCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { subCategoryName, description, categoryId } = req.body;

        if (!isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid subCategoryId' });
        }

        const subCategory = await SubCategoryModel.findOne({
            subCategoryId: id,
            isDeleted: false,
        });

        if (!subCategory) {
            return res.status(404).json({ success: false, message: 'SubCategory not found' });
        }

        if (subCategoryName)
            subCategory.subCategoryName = subCategoryName.trim();

        if (description !== undefined)
            subCategory.description = description;

        if (categoryId) {
            if (!isValidObjectId(categoryId)) {
                return res.status(400).json({ success: false, message: 'Invalid categoryId' });
            }

            const catExists = await CategoryModel.findOne({
                categoryId: categoryId,
                isDeleted: false,
            });

            if (!catExists) {
                return res.status(400).json({
                    success: false,
                    message: 'Category does not exist or is deleted',
                });
            }

            subCategory.categoryId = categoryId;
        }

        await subCategory.save();

        return res.json({ success: true, message: 'SubCategory has been updated successfully', data: subCategory });
    } catch (err) {
        console.error('Update SubCategory Error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const deleteSubCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const subCategory = await SubCategoryModel.findOne({
            subCategoryId: id,
            isDeleted: false,
        });

        if (!subCategory) {
            return res.status(404).json({ success: false, message: 'SubCategory not found' });
        }

        subCategory.isDeleted = true;
        await subCategory.save();

        return res.json({ success: true, message: 'SubCategory deleted successfully' });
    } catch (err) {
        console.error('Delete SubCategory Error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};