import { z } from 'zod';

export const createReminderSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  dueDate: z.string().datetime().or(z.date()),
  amount: z.number().int().positive().optional(),
  type: z.enum(['bill', 'custom', 'log_nudge']).default('custom'),
  recurrence: z.enum(['none', 'daily', 'weekly', 'monthly']).default('none'),
  channel: z.enum(['email', 'in_app', 'both']).default('both'),
});
