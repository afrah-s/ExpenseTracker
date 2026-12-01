import { Router } from 'express';
import { ExpenseController } from './expense.controller';
import { requireAuth } from '../../middleware/requireAuth';
import { validate } from '../../middleware/validate';
import { createExpenseSchema, updateExpenseSchema, queryExpensesSchema } from './expense.schema';

const router = Router();

router.use(requireAuth);

router.get('/', validate({ query: queryExpensesSchema }), ExpenseController.getExpenses);
router.post('/', validate({ body: createExpenseSchema }), ExpenseController.createExpense);
router.patch('/:id', validate({ body: updateExpenseSchema }), ExpenseController.updateExpense);
router.delete('/:id', ExpenseController.deleteExpense);

export default router;
