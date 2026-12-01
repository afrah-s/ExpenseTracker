import { Router } from 'express';
import { InsightController } from './insight.controller';
import { requireAuth } from '../../middleware/requireAuth';

const router = Router();

router.use(requireAuth);

router.get('/', InsightController.getInsights);

export default router;
