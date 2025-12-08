import Joi from "joi";

export const createSubCategorySchema = Joi.object({
    subCategoryName: Joi.string().trim().max(100).required(),
    description: Joi.string().trim().max(255).allow("", null),
    categoryId: Joi.string().required(),
});

export const updateSubCategorySchema = Joi.object({
    subCategoryName: Joi.string().trim().max(100),
    description: Joi.string().trim().max(255).allow("", null),
    categoryId: Joi.string(),
});

export const listSubCategorySchema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sortBy: Joi.string().valid("subCategoryName", "createdAt", "updatedAt").default("createdAt"),
    sortOrder: Joi.string().valid("asc", "desc").default("desc"),
    search: Joi.string().allow(""),
    subCategoryName: Joi.string().allow(""),
    description: Joi.string().allow(""),
    categoryId: Joi.string().allow(""),
    fromDate: Joi.date(),
    toDate: Joi.date(),
});