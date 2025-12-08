import express from 'express';

import categoryRoutes from '../modules/category/category.routes.js';
import subCategoryRoutes from '../modules/subCategory/subCategory.routes.js';
import courseRoutes from '../modules/course/course.routes.js';

const router = express.Router();

router.use('/categories', categoryRoutes);
router.use('/subcategories', subCategoryRoutes);
router.use('/courses', courseRoutes);

export default router;
