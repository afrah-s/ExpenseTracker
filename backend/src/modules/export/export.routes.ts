import { Router } from 'express';
import { ExportController } from './export.controller';
import { requireAuth } from '../../middleware/requireAuth';

const router = Router();

router.use(requireAuth);

router.get('/', ExportController.exportData);

export default router;
