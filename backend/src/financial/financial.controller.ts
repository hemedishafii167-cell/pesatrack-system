import { Body, Controller, Get, Param, Post, Query, Req, UseGuards, Patch, UploadedFile, UseInterceptors, Delete, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomUUID } from 'crypto';
import { join } from 'path';
import { mkdirSync, existsSync, unlinkSync } from 'fs';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FinancialService } from './financial.service';
import { CreateAccountDto, MoneyTransactionDto, OpeningBalanceDto, TransferDto, CreateCategoryDto, UpdateAccountDto, CreateDebtDto, DebtPaymentDto, UpdateCategoryDto, GiveMoneyDto, UpsertBudgetDto, CreateSavingsGoalDto, SavingsContributionDto, CreateRecurringBillDto, CashFlowClassificationDto } from './dto/financial.dto';
const uploadDir=process.env.UPLOAD_DIR||join(process.cwd(),'uploads');
if(!existsSync(uploadDir))mkdirSync(uploadDir,{recursive:true});
const allowedMime:Record<string,string>={'image/png':'.png','image/jpeg':'.jpg','image/webp':'.webp'};
@Controller('financial')
@UseGuards(JwtAuthGuard)
export class FinancialController {
 constructor(private readonly service:FinancialService){}
 @Get('intelligence') financialIntelligence(@Req() req:any,@Query('days') days?:string){return this.service.financialIntelligence(req.user.sub,days?Number(days):90);}
 @Get('savings-goals') savingsGoals(@Req() req:any){return this.service.listSavingsGoals(req.user.sub);}
 @Post('savings-goals') createSavingsGoal(@Req() req:any,@Body() body:CreateSavingsGoalDto){return this.service.createSavingsGoal(req.user.sub,body);}
 @Post('savings-goals/:id/contributions') contributeSavings(@Req() req:any,@Param('id') id:string,@Body() body:SavingsContributionDto){return this.service.contributeSavingsGoal(req.user.sub,id,body);}
 @Delete('savings-goals/:id') deleteSavingsGoal(@Req() req:any,@Param('id') id:string){return this.service.deleteSavingsGoal(req.user.sub,id);}
 @Get('budgets') budgets(@Req() req:any,@Query('month') month?:string){return this.service.listBudgets(req.user.sub,month);}
 @Get('budget-insights') budgetInsights(@Req() req:any,@Query('month') month?:string){return this.service.budgetInsights(req.user.sub,month);}
 @Post('budgets') saveBudget(@Req() req:any,@Body() body:UpsertBudgetDto){return this.service.saveBudget(req.user.sub,body);}
 @Delete('budgets/:id') deleteBudget(@Req() req:any,@Param('id') id:string){return this.service.deleteBudget(req.user.sub,id);}
 @Get('reconciliation') reconciliation(@Req() req:any,@Query('from') from?:string,@Query('to') to?:string){return this.service.reconciliation(req.user.sub,from,to);}
 @Get('reconciliation/:accountId/entries') reconciliationEntries(@Req() req:any,@Param('accountId') accountId:string,@Query('from') from?:string,@Query('to') to?:string){return this.service.reconciliationEntries(req.user.sub,accountId,from,to);}
 @Post('money-given') giveMoney(@Req() req:any,@Body() body:GiveMoneyDto){return this.service.giveMoney(req.user.sub,body);}
 @Get('debts') debts(@Req() req:any){return this.service.listDebts(req.user.sub);}
 @Post('debts') createDebt(@Req() req:any,@Body() body:CreateDebtDto){return this.service.createDebt(req.user.sub,body);}
 @Post('debts/:id/payments') payDebt(@Req() req:any,@Param('id') id:string,@Body() body:DebtPaymentDto){return this.service.payDebt(req.user.sub,id,body);}
 @Get('categories') categories(@Req() req:any,@Query('kind') kind?:string){return this.service.listCategories(req.user.sub,kind);}
 @Patch('categories/:id/archive') archiveCategory(@Req() req:any,@Param('id') id:string){return this.service.archiveCategory(req.user.sub,id);}
 @Post('categories') createCategory(@Req() req:any,@Body() body:CreateCategoryDto){return this.service.createCategory(req.user.sub,body);}
 @Patch('categories/:id') updateCategory(@Req() req:any,@Param('id') id:string,@Body() body:UpdateCategoryDto){return this.service.updateCategory(req.user.sub,id,body);}
 @Delete('categories/:id') deleteCategory(@Req() req:any,@Param('id') id:string){return this.service.deleteCategory(req.user.sub,id);}
 @Get('balance-sheet') balanceSheet(@Req() req:any,@Query('asOf') asOf?:string){return this.service.balanceSheet(req.user.sub,asOf);}
 @Get('net-worth') netWorth(@Req() req:any){return this.service.netWorthSummary(req.user.sub);}
 @Get('accounts') accounts(@Req() req:any){return this.service.listAccounts(req.user.sub);}
 @Post('accounts') createAccount(@Req() req:any,@Body() body:CreateAccountDto){return this.service.createAccount(req.user.sub,body);}
 @Post('accounts/:id/logo')
 @UseInterceptors(FileInterceptor('logo',{storage:diskStorage({destination:uploadDir,filename:(_req,file,cb)=>cb(null,`${randomUUID()}${allowedMime[file.mimetype]||'.bin'}`)}),limits:{fileSize:2*1024*1024},fileFilter:(_req,file,cb)=>allowedMime[file.mimetype]?cb(null,true):cb(new BadRequestException('Logo must be PNG, JPG or WEBP.'),false)}))
 async uploadLogo(@Req() req:any,@Param('id') id:string,@UploadedFile() file:Express.Multer.File){
  if(!file)throw new BadRequestException('Choose a PNG, JPG or WEBP image.');
  try{
   const before=(await this.service.listAccounts(req.user.sub)).find((a:any)=>a.id===id) as any;
   const account=await this.service.setAccountLogo(req.user.sub,id,file.filename);
   if(before?.logoPath){const oldFile=join(uploadDir,before.logoPath);if(existsSync(oldFile))unlinkSync(oldFile);}
   return account;
  }
  catch(e){if(existsSync(file.path))unlinkSync(file.path);throw e;}
 }
 @Delete('accounts/:id/logo')
 async deleteLogo(@Req() req:any,@Param('id') id:string){
  const accounts=await this.service.listAccounts(req.user.sub);
  const current=accounts.find(a=>a.id===id) as any;
  if(!current)throw new BadRequestException('Account not found.');
  const result=await this.service.removeAccountLogo(req.user.sub,id);
  if(current.logoPath){const file=join(uploadDir,current.logoPath);if(existsSync(file))unlinkSync(file);}
  return result;
 }
 @Patch('accounts/:id') updateAccount(@Req() req:any,@Param('id') id:string,@Body() body:UpdateAccountDto){return this.service.updateAccount(req.user.sub,id,body);}
 @Patch('accounts/:id/archive') archive(@Req() req:any,@Param('id') id:string){return this.service.archiveAccount(req.user.sub,id);}
 @Post('accounts/:id/opening-balance') opening(@Req() req:any,@Param('id') id:string,@Body() body:OpeningBalanceDto){return this.service.openingBalance(req.user.sub,id,body);}
 @Post('transactions/income') income(@Req() req:any,@Body() body:MoneyTransactionDto){return this.service.createMoneyTransaction(req.user.sub,'INCOME',body);}
 @Post('transactions/expense') expense(@Req() req:any,@Body() body:MoneyTransactionDto){return this.service.createMoneyTransaction(req.user.sub,'EXPENSE',body);}
 @Post('transactions/transfer') transfer(@Req() req:any,@Body() body:TransferDto){return this.service.transfer(req.user.sub,body);}
 @Get('recurring-bills') recurringBills(@Req() req:any){return this.service.listRecurringBills(req.user.sub);}
 @Post('recurring-bills') createRecurringBill(@Req() req:any,@Body() body:CreateRecurringBillDto){return this.service.createRecurringBill(req.user.sub,body);}
 @Post('recurring-bills/:id/pay') payRecurringBill(@Req() req:any,@Param('id') id:string,@Body() body:{idempotencyKey:string;paidAt?:string}){return this.service.payRecurringBill(req.user.sub,id,body);}
 @Patch('recurring-bills/:id/active') toggleRecurringBill(@Req() req:any,@Param('id') id:string,@Body() body:{isActive:boolean}){return this.service.toggleRecurringBill(req.user.sub,id,body.isActive);}
 @Delete('recurring-bills/:id') deleteRecurringBill(@Req() req:any,@Param('id') id:string){return this.service.deleteRecurringBill(req.user.sub,id);}
 @Get('forecast') forecast(@Req() req:any,@Query('currency') currency='TZS',@Query('months') months='6'){return this.service.getCashFlowForecast(req.user.sub,currency,months);}
 @Patch('transactions/:id/cash-flow-classification') classifyCashFlow(@Req() req:any,@Param('id') id:string,@Body() body:CashFlowClassificationDto){return this.service.classifyCashFlowTransaction(req.user.sub,id,body.classification??null);}
 @Get('transactions') transactions(@Req() req:any,@Query('limit') limit?:string){return this.service.listTransactions(req.user.sub,limit?Number(limit):100);}
}
