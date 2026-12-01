import { client } from './client';
export type SavingsHistoryEntry={month:string;type:'month_end_transfer'|'reopen_reversal'|'direct_deposit';amount:number;at:string};
export type SavingsMonth={month:string;direct:number;rollover:number;total:number;finalized:boolean};
export type WalletSummary={month:string;allowance:number;allowanceConfirmed:boolean;topUps:number;incomeAdded:number;directSavings:number;savingsGoal:number;rolloverSavings:number;transferredToSavings:number;leftover:number;spent:number;walletBalance:number;finalized:boolean;finalizedAt:string|null;totalSavings:number;savingsByMonth:SavingsMonth[];savingsHistory:SavingsHistoryEntry[]};
export const getWallet=async(month?:string):Promise<WalletSummary>=>{const {data}=await client.get('/wallet',{params:month?{month}:undefined});const d=data.data;return {...d,transferredToSavings:d.transferredToSavings??0,leftover:d.leftover??d.walletBalance,savingsByMonth:d.savingsByMonth??[],savingsHistory:d.savingsHistory??[]};};
export const setAllowance=async(amount:number,month:string)=>client.put('/wallet/allowance',{amount,month});
export const addWalletMoney=async(amount:number,destination:'wallet'|'savings',month:string)=>client.post('/wallet/top-up',{amount,destination,month});
export const finalizeWallet=async(month:string)=>client.post('/wallet/finalize',{month});
export const reopenWallet=async(month:string)=>client.post('/wallet/reopen',{month,confirm:true});

export const setSavingsGoal=async(amount:number,month:string)=>client.put('/wallet/savings-goal',{amount,month});
