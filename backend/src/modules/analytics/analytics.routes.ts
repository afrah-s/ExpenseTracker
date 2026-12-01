import { Router } from 'express';
import { AnalyticsController } from './analytics.controller';
import { requireAuth } from '../../middleware/requireAuth';

const router = Router();

router.use(requireAuth);

router.get('/summary', AnalyticsController.getSummary);
router.get('/trends', AnalyticsController.getTrends);
router.get('/prediction', AnalyticsController.getPrediction);

export default router;
