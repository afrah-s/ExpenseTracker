import { Router } from 'express';
import { ReminderController } from './reminder.controller';
import { requireAuth } from '../../middleware/requireAuth';
import { validate } from '../../middleware/validate';
import { createReminderSchema } from './reminder.schema';

const router = Router();

router.use(requireAuth);

router.get('/', ReminderController.getReminders);
router.post('/', validate({ body: createReminderSchema }), ReminderController.createReminder);
router.delete('/:id', ReminderController.deleteReminder);

export default router;
