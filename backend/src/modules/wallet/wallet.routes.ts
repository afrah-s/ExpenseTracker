import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth';
import { WalletController } from './wallet.controller';
const router=Router(); router.use(requireAuth);
router.get('/',WalletController.get); router.put('/savings-goal',WalletController.savingsGoal); router.put('/allowance',WalletController.allowance); router.post('/top-up',WalletController.topup); router.post('/finalize',WalletController.finalize); router.post('/reopen',WalletController.reopen);
export default router;
