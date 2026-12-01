import { z } from 'zod';

export const createExpenseSchema = z.object({
  categoryId: z.string().min(1, 'Category ID is required'),
  amount: z
    .number()
    .int('Amount must be an integer in minor units (e.g., paise)')
    .positive('Amount must be positive'),
  currency: z.string().length(3).default('INR'),
  description: z.string().max(255).optional(),
  date: z.string().datetime().or(z.date()).optional(),
  paymentMethod: z.enum(['cash', 'upi', 'card', 'bank_transfer', 'other']).default('upi'),
});

export const updateExpenseSchema = createExpenseSchema.partial();

export const queryExpensesSchema = z.object({
  page: z.string().transform((val) => parseInt(val, 10)).default('1'),
  limit: z.string().transform((val) => parseInt(val, 10)).default('20'),
  categoryId: z.string().optional(),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be YYYY-MM').optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  paymentMethod: z.enum(['cash', 'upi', 'card', 'bank_transfer', 'other']).optional(),
  search: z.string().optional(),
});
