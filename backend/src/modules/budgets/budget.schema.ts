import { z } from 'zod';

export const createBudgetSchema = z.object({
  categoryId: z.string().optional().nullable(),
  amount: z.number().int().positive(),
  period: z.enum(['monthly', 'semester']).default('monthly'),
  startDate: z.string().datetime().or(z.date()),
  endDate: z.string().datetime().or(z.date()),
});

export const updateBudgetSchema = createBudgetSchema.partial();
