import mongoose from 'mongoose';
import CategoryModel from './category.model.js';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const createCategory = async (req, res) => {
    try {
        const { categoryName, description } = req.body;

        if (!categoryName) {
            return res.status(400).json({ success: false, message: 'categoryName is required' });
        }

        const exists = await CategoryModel.findOne({
            categoryName: categoryName.trim(),
            isDeleted: false,
        });

        if (exists) {
            return res.status(409).json({ success: false, message: 'Category already exists' });
        }

        const category = await CategoryModel.create({
            categoryName: categoryName.trim(),
            description,
        });

        return res.status(201).json({ success: true, data: category });
    } catch (err) {
        console.error('Create Category Error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const getCategories = async (req, res) => {
    try {
        let {
            page = 1,
            limit = 10,
            sortBy = 'createdAt',
            sortOrder = 'desc',
            search,
            categoryName,
            fromDate,
            toDate,
        } = req.query;

        page = parseInt(page, 10);
        limit = parseInt(limit, 10);

        const filter = { isDeleted: false };

        if (categoryName) {
            filter.categoryName = { $regex: categoryName, $options: 'i' };
        }

        if (search) {
            filter.$or = [
                { categoryName: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
            ];
        }

        if (fromDate || toDate) {
            filter.createdAt = {};
            if (fromDate) filter.createdAt.$gte = new Date(fromDate);
            if (toDate) filter.createdAt.$lte = new Date(toDate);
        }

        const sortDirection = sortOrder === 'asc' ? 1 : -1;
        const sort = { [sortBy]: sortDirection };

        const total = await CategoryModel.countDocuments(filter);

        const categories = await CategoryModel.find(filter).sort(sort).skip((page - 1) * limit).limit(limit);

        return res.json({
            success: true,
            data: categories,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit) || 1,
            },
        });
    } catch (err) {
        return res
            .status(500)
            .json({ success: false, message: 'Internal server error' });
    }
};

export const getCategoryById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid categoryId' });
        }

        const category = await CategoryModel.findOne({
            categoryId: id,
            isDeleted: false,
        });

        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        return res.json({ success: true, data: category });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { categoryName, description } = req.body;

        if (!isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid categoryId' });
        }

        const category = await CategoryModel.findOne({
            categoryId: id,
            isDeleted: false,
        });

        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        if (categoryName) {
            const exists = await CategoryModel.findOne({
                categoryName: categoryName.trim(),
                categoryId: { $ne: id },
                isDeleted: false,
            });

            if (exists) {
                return res.status(409).json({
                    success: false,
                    message: 'Category name already exists',
                });
            }

            category.categoryName = categoryName.trim();
        }

        if (description !== undefined) category.description = description;

        await category.save();

        return res.json({ success: true, data: category });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid categoryId' });
        }

        const category = await CategoryModel.findOne({
            categoryId: id,
            isDeleted: false,
        });

        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        category.isDeleted = true;
        await category.save();

        return res.json({ success: true, message: 'Category deleted successfully' });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const getCategoryWithSubCategoryCount = async (req, res) => {
    try {
        const result = await CategoryModel.aggregate([
            {
                $match: {
                    isDeleted: false
                }
            },
            {
                $lookup: {
                    from: 'subcategories',
                    localField: 'categoryId',
                    foreignField: 'categoryId',
                    as: 'subCategories'
                }
            },
            {
                $addFields: {
                    subCategoryCount: {
                        $size: {
                            $filter: {
                                input: '$subCategories',
                                as: 'sc',
                                cond: { $eq: ['$$sc.isDeleted', false] }
                            }
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    __v: 0,
                    subCategories: 0
                }
            },
            {
                $sort: {
                    createdAt: -1
                }
            }
        ]);

        return res.json({
            success: true,
            message: 'Category with subcategory count fetched successfully',
            data: result
        });
    } catch (err) {
        console.error('Get Category SubCategory Count Error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};