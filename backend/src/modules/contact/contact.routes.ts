import { Router } from 'express';
import { ContactController } from './contact.controller';
import { contactLimiter } from '../../middleware/rateLimiter';
import { z } from 'zod';
import { validate } from '../../middleware/validate';

const router = Router();

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  subject: z.string().min(1, 'Subject is required'),
  message: z.string().min(1, 'Message is required'),
});

router.post('/', contactLimiter, validate({ body: contactSchema }), ContactController.submitContactForm);

export default router;
