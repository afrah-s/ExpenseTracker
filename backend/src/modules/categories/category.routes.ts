import { Router } from 'express';
import { CategoryController } from './category.controller';
import { requireAuth } from '../../middleware/requireAuth';
import { validate } from '../../middleware/validate';
import { createCategorySchema, updateCategorySchema } from './category.schema';

const router = Router();

router.use(requireAuth);

router.get('/', CategoryController.getCategories);
router.post('/', validate({ body: createCategorySchema }), CategoryController.createCategory);
router.patch('/:id', validate({ body: updateCategorySchema }), CategoryController.updateCategory);
router.delete('/:id', CategoryController.deleteCategory);

export default router;
