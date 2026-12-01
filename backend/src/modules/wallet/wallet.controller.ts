import { Request, Response, NextFunction } from 'express';
import { WalletService } from './wallet.service';
export class WalletController {
  static async get(req: Request,res: Response,next: NextFunction){ try { const month=String(req.query.month||''); const userId=req.user!.userId; const data=await WalletService.get(userId, month||undefined); const savings=await WalletService.savingsOverview(userId); res.json({success:true,data:{...data,totalSavings:savings.totalSavings,savingsByMonth:savings.byMonth,savingsHistory:savings.history}}); } catch(e){next(e);} }
  static async savingsGoal(req: Request,res: Response,next: NextFunction){try{const data=await WalletService.setSavingsGoal(req.user!.userId,req.body.amount,req.body.month);res.json({success:true,data});}catch(e){next(e);}}
  static async allowance(req: Request,res: Response,next: NextFunction){try{const data=await WalletService.confirmAllowance(req.user!.userId,req.body.amount,req.body.month);res.json({success:true,data});}catch(e){next(e);}}
  static async topup(req: Request,res: Response,next: NextFunction){try{const data=await WalletService.topUp(req.user!.userId,req.body.amount,req.body.destination,req.body.month);res.json({success:true,data});}catch(e){next(e);}}
  static async finalize(req: Request,res: Response,next: NextFunction){try{const data=await WalletService.finalize(req.user!.userId,req.body.month);res.json({success:true,data});}catch(e){next(e);}}
  static async reopen(req: Request,res: Response,next: NextFunction){try{const data=await WalletService.reopen(req.user!.userId,req.body.month,req.body.confirm);res.json({success:true,data});}catch(e){next(e);}}
}
