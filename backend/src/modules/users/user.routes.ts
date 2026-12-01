import { Router } from 'express';
import { UserController } from './user.controller';
import { requireAuth } from '../../middleware/requireAuth';
import { validate } from '../../middleware/validate';
import { updateUserSchema, deleteUserSchema } from './user.schema';

const router = Router();

router.use(requireAuth);

router.get('/me', UserController.getProfile);
router.patch('/me', validate({ body: updateUserSchema }), UserController.updateProfile);
router.delete('/me', validate({ body: deleteUserSchema }), UserController.deleteAccount);

export default router;
