import express from "express";
import {
    createCourse,
    getCourses,
    getCourseById,
    updateCourse,
    deleteCourse,
} from "./course.controller.js";

import {
    createCourseSchema,
    updateCourseSchema,
    listCourseSchema,
} from "./course.validation.js";

import { validate } from "../../middlewares/validate.js";
import { validateQuery } from "../../middlewares/validateQuery.js";

const router = express.Router();

router.post("/create", validate(createCourseSchema), createCourse);
router.get("/list", validateQuery(listCourseSchema), getCourses);
router.get("/details/:id", getCourseById);
router.put("/update/:id", validate(updateCourseSchema), updateCourse);
router.delete("/delete/:id", deleteCourse);

export default router;
