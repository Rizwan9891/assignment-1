import Joi from "joi";

export const createCategorySchema = Joi.object({
    categoryName: Joi.string().trim().max(100).required(),
    description: Joi.string().trim().max(255).allow("", null),
});

export const updateCategorySchema = Joi.object({
    categoryName: Joi.string().trim().max(100),
    description: Joi.string().trim().max(255).allow("", null),
});

export const listCategorySchema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sortBy: Joi.string().valid("categoryName", "createdAt", "updatedAt").default("createdAt"),
    sortOrder: Joi.string().valid("asc", "desc").default("desc"),
    search: Joi.string().allow(""),
    categoryName: Joi.string().allow(""),
    description: Joi.string().allow(""),
    fromDate: Joi.date(),
    toDate: Joi.date(),
});