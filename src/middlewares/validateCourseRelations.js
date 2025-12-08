import mongoose from 'mongoose';
import CategoryModel from '../modules/category/category.model.js';
import SubCategoryModel from '../modules/subCategory/subCategory.model.js';

const { isValidObjectId } = mongoose;

export const validateCourseRelations = async (categoryIds = [], subCategoryIds = []) => {
    for (const id of categoryIds) {
        if (!isValidObjectId(id)) {
            return { ok: false, message: 'Invalid categoryId' };
        }
    }

    for (const id of subCategoryIds) {
        if (!isValidObjectId(id)) {
            return { ok: false, message: 'Invalid subCategoryId' };
        }
    }

    const categories = await CategoryModel.find({
        categoryId: { $in: categoryIds },
        isDeleted: false
    });

    if (categories.length !== categoryIds.length) {
        return { ok: false, message: 'Some categories are invalid or deleted' };
    }

    if (!subCategoryIds.length) {
        return { ok: true };
    }

    const subCategories = await SubCategoryModel.find({
        subCategoryId: { $in: subCategoryIds },
        isDeleted: false
    });

    if (subCategories.length !== subCategoryIds.length) {
        return { ok: false, message: 'Some subcategories are invalid or deleted' };
    }

    const categoryIdStrings = categoryIds.map((id) => id.toString());
    const invalidSubs = subCategories.filter((sc) => !categoryIdStrings.includes(sc.categoryId.toString()));

    if (invalidSubs.length) {
        return { ok: false, message: 'Some subcategories do not belong to selected categories' };
    }

    return { ok: true };
};
