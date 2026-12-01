import { Router } from 'express';
import { RewardController } from './reward.controller';
import { requireAuth } from '../../middleware/requireAuth';

const router = Router();

router.use(requireAuth);

router.get('/streak', RewardController.getStreak);

export default router;
