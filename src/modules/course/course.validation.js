import Joi from "joi";

export const createCourseSchema = Joi.object({
    title: Joi.string().trim().max(150).required(),
    description: Joi.string().trim().max(500).allow("", null),
    categoryIds: Joi.array()
        .items(
            Joi.object({
                categoryId: Joi.string().required(),
            }).required()
        ).min(1).required(),
    subCategoryIds: Joi.array()
        .items(
            Joi.object({
                subCategoryId: Joi.string().required(),
            })
        ).default([]),
});

export const updateCourseSchema = Joi.object({
    title: Joi.string().trim().max(150),
    description: Joi.string().trim().max(500).allow("", null),
    categoryIds: Joi.array().items(
        Joi.object({
            categoryId: Joi.string().required(),
        }).required()
    ),
    subCategoryIds: Joi.array().items(
        Joi.object({
            subCategoryId: Joi.string().required(),
        })
    ),
});

export const listCourseSchema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sortBy: Joi.string()
        .valid("title", "createdAt", "updatedAt")
        .default("createdAt"),
    sortOrder: Joi.string().valid("asc", "desc").default("desc"),
    search: Joi.string().allow(""),
    categoryId: Joi.string().allow(""),
    subCategoryId: Joi.string().allow(""),
});