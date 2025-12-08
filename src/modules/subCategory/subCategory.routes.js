import express from "express";
import {
    createSubCategory,
    getSubCategories,
    getSubCategoryById,
    updateSubCategory,
    deleteSubCategory,
} from "./subCategory.controller.js";

import {
    createSubCategorySchema,
    updateSubCategorySchema,
    listSubCategorySchema,
} from "./subCategory.validation.js";

import { validate } from "../../middlewares/validate.js";
import { validateQuery } from "../../middlewares/validateQuery.js";

const router = express.Router();

router.post("/create", validate(createSubCategorySchema), createSubCategory);
router.get("/list", validateQuery(listSubCategorySchema), getSubCategories);
router.get("/details/:id", getSubCategoryById);
router.put("/update/:id", validate(updateSubCategorySchema), updateSubCategory);
router.delete("/delete/:id", deleteSubCategory);

export default router;
