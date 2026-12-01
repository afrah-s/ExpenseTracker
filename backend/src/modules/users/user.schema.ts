import { z } from 'zod';

export const updateUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  currency: z.string().length(3, 'Currency code must be 3 letters (e.g. INR, USD)').optional(),
});

export const deleteUserSchema = z.object({
  confirmationText: z.literal('DELETE MY ACCOUNT', {
    errorMap: () => ({ message: 'Please type "DELETE MY ACCOUNT" to confirm deletion' }),
  }),
});
