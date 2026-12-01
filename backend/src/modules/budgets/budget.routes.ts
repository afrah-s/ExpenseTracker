import { Router } from 'express';
import { BudgetController } from './budget.controller';
import { requireAuth } from '../../middleware/requireAuth';
import { validate } from '../../middleware/validate';
import { createBudgetSchema, updateBudgetSchema } from './budget.schema';

const router = Router();

router.use(requireAuth);

router.get('/', BudgetController.getBudgets);
router.post('/', validate({ body: createBudgetSchema }), BudgetController.createBudget);
router.patch('/:id', validate({ body: updateBudgetSchema }), BudgetController.updateBudget);
router.delete('/:id', BudgetController.deleteBudget);

export default router;
