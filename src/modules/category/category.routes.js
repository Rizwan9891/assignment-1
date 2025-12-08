import express from "express";
import {
    createCategory,
    getCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
    getCategoryWithSubCategoryCount,
} from "./category.controller.js";

import {
    createCategorySchema,
    updateCategorySchema,
    listCategorySchema,
} from "./category.validation.js";

import { validate } from "../../middlewares/validate.js";
import { validateQuery } from "../../middlewares/validateQuery.js";

const router = express.Router();

router.post("/create", validate(createCategorySchema), createCategory);
router.get("/list", validateQuery(listCategorySchema), getCategories);
router.get("/details/:id", getCategoryById);
router.put("/update/:id", validate(updateCategorySchema), updateCategory);
router.delete("/delete/:id", deleteCategory);
router.get("/count", getCategoryWithSubCategoryCount);

export default router;