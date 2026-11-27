import { randomUUID } from 'crypto';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';

@Injectable()
export class FinancialService {
 constructor(private readonly prisma:PrismaService){}
 private decimal(v:string){try{const d=new Prisma.Decimal(v);if(!d.isFinite()||d.lte(0))throw new Error();return d;}catch{throw new BadRequestException('Kiasi lazima kiwe namba kubwa kuliko sifuri.');}}
 private nonNegativeDecimal(v:string='0'){try{const d=new Prisma.Decimal(v);if(!d.isFinite()||d.lt(0))throw new Error();return d;}catch{throw new BadRequestException('Riba lazima iwe sifuri au zaidi.');}}
 private async ownedAccount(userId:string,id:string,tx:any=this.prisma){
  const account=await tx.financialAccount.findFirst({where:{id,userId,archivedAt:null}});
  if(!account)throw new NotFoundException('Akaunti haijapatikana.');
  return account;
 }
 private async balance(tx:any,accountId:string){
  const result=await tx.ledgerEntry.aggregate({where:{accountId},_sum:{amount:true}});
  return result._sum.amount??new Prisma.Decimal(0);
 }



 async giveMoney(userId:string,input:{accountId:string;recipientName:string;amount:string;interestAmount?:string;type:'LOAN'|'GIFT'|'DONATION'|'OTHER';purpose?:string;occurredAt?:string;idempotencyKey:string;dueDate?:string}){
  const amount=this.decimal(input.amount);
  const interestAmount=input.type==='LOAN'?this.nonNegativeDecimal(input.interestAmount||'0'):new Prisma.Decimal(0);
  const recipientName=input.recipientName.trim();
  if(!recipientName)throw new BadRequestException('Recipient name is required.');
  return this.prisma.$transaction(async tx=>{
   await tx.$queryRaw`SELECT id FROM financial_accounts WHERE id = ${input.accountId}::uuid AND user_id = ${userId}::uuid FOR UPDATE`;
   const existing=await tx.financialTransaction.findUnique({where:{userId_idempotencyKey:{userId,idempotencyKey:input.idempotencyKey}}});
   if(existing)return existing;
   const account=await this.ownedAccount(userId,input.accountId,tx);
   const balance=await this.balance(tx,account.id);
   if(balance.lt(amount))throw new BadRequestException('Salio halitoshi. PesaTrack hairuhusu overdraft.');
   const receiptNumber=`PT-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${randomUUID().slice(0,8).toUpperCase()}`;
   const isLoan=input.type==='LOAN';
   const transaction=await tx.financialTransaction.create({data:{
    userId,idempotencyKey:input.idempotencyKey,type:isLoan?'ADJUSTMENT':'EXPENSE',status:'POSTED',
    description:`${input.type==='LOAN'?'Loan given':input.type==='GIFT'?'Gift given':input.type==='DONATION'?'Donation':'Money given'} - ${recipientName}`,
    recipientName,purpose:input.purpose||null,moneyGivenType:input.type,receiptNumber,
    amount,currency:account.currency,occurredAt:input.occurredAt?new Date(input.occurredAt):new Date()
   }});
   await tx.ledgerEntry.create({data:{transactionId:transaction.id,accountId:account.id,amount:amount.negated(),currency:account.currency}});
   if(isLoan){
    const debt=await tx.debt.create({data:{userId,personName:recipientName,direction:'OWED_TO_ME',amount,currency:account.currency,dueDate:input.dueDate?new Date(input.dueDate):null,borrowedAt:input.occurredAt?new Date(input.occurredAt):new Date(),notes:input.purpose||null,interestAmount,originatingTransactionId:transaction.id}});
    return {...transaction,interestAmount:debt.interestAmount.toFixed(4),totalAmount:new Prisma.Decimal(debt.amount).plus(debt.interestAmount).toFixed(4)};
   }
   return transaction;
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
 }
 async createDebt(userId:string,input:{personName:string;direction:'I_OWE'|'OWED_TO_ME';amount:string;interestAmount?:string;currency:string;accountId:string;idempotencyKey:string;dueDate?:string;borrowedAt?:string;notes?:string}){
  const amount=this.decimal(input.amount);
  const interestAmount=this.nonNegativeDecimal(input.interestAmount||'0');
  const currency=input.currency.trim().toUpperCase();
  const personName=input.personName.trim();
  if(!personName)throw new BadRequestException('Person name is required.');
  if(!/^[A-Z]{3}$/.test(currency))throw new BadRequestException('Currency must be a three-letter code.');
  return this.prisma.$transaction(async tx=>{
   await tx.$queryRaw`SELECT id FROM financial_accounts WHERE id = ${input.accountId}::uuid AND user_id = ${userId}::uuid FOR UPDATE`;
   const existing=await tx.financialTransaction.findUnique({where:{userId_idempotencyKey:{userId,idempotencyKey:input.idempotencyKey}}});
   if(existing){const linked=await tx.debt.findFirst({where:{userId,originatingTransactionId:existing.id}});if(linked)return linked;throw new ConflictException('This request key has already been used.');}
   const account=await this.ownedAccount(userId,input.accountId,tx);
   if(account.currency!==currency)throw new BadRequestException('Sarafu ya deni lazima ilingane na sarafu ya akaunti iliyochaguliwa.');
   const balance=await this.balance(tx,account.id);
   const isOwedToMe=input.direction==='OWED_TO_ME';
   if(isOwedToMe&&balance.lt(amount))throw new BadRequestException('Salio halitoshi kutoa mkopo kwenye akaunti hii.');
   const now=input.borrowedAt?new Date(input.borrowedAt):new Date();
   const receiptNumber=`PT-${now.toISOString().slice(0,10).replace(/-/g,'')}-${randomUUID().slice(0,8).toUpperCase()}`;
   const transaction=await tx.financialTransaction.create({data:{userId,idempotencyKey:input.idempotencyKey,type:'ADJUSTMENT',status:'POSTED',description:`${isOwedToMe?'Loan given':'Loan received'} - ${personName}`,recipientName:personName,purpose:input.notes||null,moneyGivenType:'LOAN',receiptNumber,amount,currency,occurredAt:now}});
   await tx.ledgerEntry.create({data:{transactionId:transaction.id,accountId:account.id,amount:isOwedToMe?amount.negated():amount,currency}});
   const debt=await tx.debt.create({data:{userId,personName,direction:input.direction,amount,interestAmount,currency,dueDate:input.dueDate?new Date(input.dueDate):null,borrowedAt:now,notes:input.notes,originatingTransactionId:transaction.id}});
   return {...debt,totalAmount:amount.plus(interestAmount).toFixed(4),receiptNumber,transactionId:transaction.id};
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
 }
 async payDebt(userId:string,id:string,input:{accountId:string;amount:string;idempotencyKey:string;paymentDate?:string;description?:string}){
  const amount=this.decimal(input.amount);
  return this.prisma.$transaction(async tx=>{
   const existing=await tx.financialTransaction.findUnique({where:{userId_idempotencyKey:{userId,idempotencyKey:input.idempotencyKey}}});
   if(existing)return existing;
   await tx.$queryRaw`SELECT id FROM debts WHERE id = ${id}::uuid AND user_id = ${userId}::uuid FOR UPDATE`;
   await tx.$queryRaw`SELECT id FROM financial_accounts WHERE id = ${input.accountId}::uuid AND user_id = ${userId}::uuid FOR UPDATE`;
   const debt=await tx.debt.findFirst({where:{id,userId},include:{payments:true}});
   if(!debt)throw new NotFoundException('Debt not found.');
   const account=await this.ownedAccount(userId,input.accountId,tx);
   if(account.currency!==debt.currency)throw new BadRequestException('Sarafu ya akaunti lazima ilingane na sarafu ya deni.');
   const paid=debt.payments.reduce((sum,p)=>sum.plus(p.amount),new Prisma.Decimal(0));
   const outstanding=new Prisma.Decimal(debt.amount).plus(debt.interestAmount).minus(paid);
   if(outstanding.lte(0))throw new BadRequestException('Deni hili tayari limelipwa lote.');
   if(amount.gt(outstanding))throw new BadRequestException('Kiasi cha malipo kinazidi salio la deni.');
   const isExpense=debt.direction==='I_OWE';
   const balance=await this.balance(tx,account.id);
   if(isExpense&&balance.lt(amount))throw new BadRequestException('Salio halitoshi kulipa deni.');
   const transaction=await tx.financialTransaction.create({data:{userId,idempotencyKey:input.idempotencyKey,type:isExpense?'EXPENSE':'INCOME',status:'POSTED',description:input.description||`${isExpense?'Debt repayment':'Debt collection'} - ${debt.personName}`,amount,currency:debt.currency,occurredAt:input.paymentDate?new Date(input.paymentDate):new Date()}});
   await tx.ledgerEntry.create({data:{transactionId:transaction.id,accountId:account.id,amount:isExpense?amount.negated():amount,currency:account.currency}});
   await tx.debtPayment.create({data:{debtId:id,transactionId:transaction.id,amount,currency:debt.currency,paymentDate:input.paymentDate?new Date(input.paymentDate):new Date()}});
   await tx.debt.update({where:{id},data:{status:amount.eq(outstanding)?'SETTLED':'OPEN'}});
   return transaction;
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
 }
 async listDebts(userId:string){
  const debts=await this.prisma.debt.findMany({where:{userId},include:{payments:{orderBy:{createdAt:'desc'}},originatingTransaction:{include:{ledger:{include:{account:{select:{id:true,name:true}}}}}}},orderBy:{createdAt:'desc'}});
  return debts.map(d=>{
   const paid=d.payments.reduce((sum,p)=>sum.plus(p.amount),new Prisma.Decimal(0));
   const totalAmount=new Prisma.Decimal(d.amount).plus(d.interestAmount);
   const outstanding=totalAmount.minus(paid);
   return {...d,totalAmount:totalAmount.toFixed(4),accountName:d.originatingTransaction?.ledger?.[0]?.account?.name||null,receiptNumber:d.originatingTransaction?.receiptNumber||null,status:outstanding.lte(0)?'SETTLED':'OPEN',paidAmount:paid.toFixed(4),outstandingAmount:outstanding.toFixed(4)};
  });
 }

 async listCategories(userId:string,kind?:string){
  const defaults=[
   ['Salary','INCOME'],['Business income','INCOME'],['Freelance','INCOME'],['Investment','INCOME'],['Rental income','INCOME'],['Other income','INCOME'],
   ['Food & groceries','EXPENSE'],['Transport','EXPENSE'],['Rent','EXPENSE'],['Utilities','EXPENSE'],['Healthcare','EXPENSE'],['Education','EXPENSE'],['Shopping','EXPENSE'],['Entertainment','EXPENSE'],['Debt payment','EXPENSE'],['Other expense','EXPENSE']
  ];
  const existing=await this.prisma.category.count({where:{userId}});
  if(existing===0){
   await this.prisma.category.createMany({data:defaults.map(([name,k])=>({userId,name,kind:k})),skipDuplicates:true});
  }
  return this.prisma.category.findMany({where:{userId,isArchived:false,...(kind?{kind}:{})},orderBy:[{kind:'asc'},{name:'asc'}]});
 }
 async createCategory(userId:string,input:{name:string;kind:string}){
  if(!['INCOME','EXPENSE'].includes(input.kind))throw new BadRequestException('Category type must be INCOME or EXPENSE.');
  const name=input.name.trim();
  const duplicate=await this.prisma.category.findFirst({where:{userId,name,kind:input.kind}});
  if(duplicate)throw new ConflictException('A category with this name already exists.');
  return this.prisma.category.create({data:{userId,name,kind:input.kind}});
 }
 async updateCategory(userId:string,id:string,input:{name?:string}){
  const category=await this.prisma.category.findFirst({where:{id,userId}});
  if(!category)throw new NotFoundException('Category not found.');
  const name=input.name?.trim();
  if(!name)return category;
  const duplicate=await this.prisma.category.findFirst({where:{userId,kind:category.kind,name,NOT:{id}}});
  if(duplicate)throw new ConflictException('A category with this name already exists.');
  return this.prisma.category.update({where:{id},data:{name}});
 }
 async archiveCategory(userId:string,id:string){
  const category=await this.prisma.category.findFirst({where:{id,userId,isArchived:false}});
  if(!category)throw new NotFoundException('Category not found.');
  return this.prisma.category.update({where:{id},data:{isArchived:true}});
 }

 async deleteCategory(userId:string,id:string){
  const category=await this.prisma.category.findFirst({where:{id,userId}});
  if(!category)throw new NotFoundException('Category not found.');
  const used=await this.prisma.financialTransaction.count({where:{userId,categoryId:id}});
  if(used>0)throw new ConflictException('This category is used by existing transactions. Rename it instead of deleting it.');
  await this.prisma.category.delete({where:{id}});
  return {success:true};
 }

 async reconciliation(userId:string,from?:string,to?:string){
  const start=from?new Date(`${from}T00:00:00.000`):null;
  const end=to?new Date(`${to}T23:59:59.999`):new Date();
  if(start&&Number.isNaN(start.getTime()))throw new BadRequestException('Tarehe ya kuanzia si sahihi.');
  if(end&&Number.isNaN(end.getTime()))throw new BadRequestException('Tarehe ya mwisho si sahihi.');
  if(start&&end&&start>end)throw new BadRequestException('Tarehe ya kuanzia haiwezi kuwa baada ya tarehe ya mwisho.');
  const accounts=await this.prisma.financialAccount.findMany({where:{userId},orderBy:{createdAt:'asc'}});
  return Promise.all(accounts.map(async account=>{
   const entries=await this.prisma.ledgerEntry.findMany({
    where:{accountId:account.id,transaction:{status:'POSTED',occurredAt:{lte:end}}},
    include:{transaction:{select:{type:true,occurredAt:true,description:true}}},
    orderBy:{transaction:{occurredAt:'asc'}}
   });
   let opening=new Prisma.Decimal(0),income=new Prisma.Decimal(0),expense=new Prisma.Decimal(0),transferIn=new Prisma.Decimal(0),transferOut=new Prisma.Decimal(0),otherIn=new Prisma.Decimal(0),otherOut=new Prisma.Decimal(0),actual=new Prisma.Decimal(0);
   let lastTransactionDate:Date|null=null;
   for(const entry of entries){
    const amount=new Prisma.Decimal(entry.amount);const date=entry.transaction.occurredAt;actual=actual.plus(amount);
    if(!lastTransactionDate||date>lastTransactionDate)lastTransactionDate=date;
    if(start&&date<start){opening=opening.plus(amount);continue;}
    if(!start&&entry.transaction.type==='OPENING_BALANCE'){opening=opening.plus(amount);continue;}
    if(!start||date>=start){
     switch(entry.transaction.type){
      case 'OPENING_BALANCE': opening=opening.plus(amount);break;
      case 'INCOME': income=income.plus(amount);break;
      case 'EXPENSE': if(amount.lt(0))expense=expense.plus(amount.abs());else expense=expense.plus(amount);break;
      case 'TRANSFER': if(amount.gte(0))transferIn=transferIn.plus(amount);else transferOut=transferOut.plus(amount.abs());break;
      case 'ADJUSTMENT': if(amount.gte(0))otherIn=otherIn.plus(amount);else otherOut=otherOut.plus(amount.abs());break;
     }
    }
   }
   const expected=opening.plus(income).minus(expense).plus(transferIn).minus(transferOut).plus(otherIn).minus(otherOut);
   return {accountId:account.id,accountName:account.name,currency:account.currency,accountType:account.type,archived:!!account.archivedAt,openingBalance:opening.toFixed(4),income:income.toFixed(4),expense:expense.toFixed(4),transferIn:transferIn.toFixed(4),transferOut:transferOut.toFixed(4),otherIn:otherIn.toFixed(4),otherOut:otherOut.toFixed(4),adjustments:otherIn.minus(otherOut).toFixed(4),expectedClosing:expected.toFixed(4),actualBalance:actual.toFixed(4),difference:actual.minus(expected).toFixed(4),lastTransactionDate:lastTransactionDate?.toISOString()??null,reconciliationDate:end.toISOString(),reconciled:actual.equals(expected)};
  }));
 }
 async reconciliationEntries(userId:string,accountId:string,from?:string,to?:string){
  await this.ownedAccount(userId,accountId);
  const where:any={accountId,transaction:{status:'POSTED'}};
  if(from||to){where.transaction.occurredAt={...(from?{gte:new Date(`${from}T00:00:00.000`)}:{}),...(to?{lte:new Date(`${to}T23:59:59.999`)}:{})};}
  const entries=await this.prisma.ledgerEntry.findMany({where,include:{transaction:{select:{id:true,type:true,description:true,amount:true,currency:true,occurredAt:true,status:true,category:{select:{id:true,name:true,kind:true}}}}},orderBy:{transaction:{occurredAt:'desc'}}});
  return entries.map(e=>({id:e.id,amount:e.amount.toString(),currency:e.currency,transaction:e.transaction}));
 }
 async balanceSheet(userId:string,asOf?:string){
  const date=asOf?new Date(`${asOf}T23:59:59.999`):new Date();
  if(Number.isNaN(date.getTime()))throw new BadRequestException('Tarehe ya mizania si sahihi.');
  const accounts=await this.prisma.financialAccount.findMany({
   where:{userId,createdAt:{lte:date},OR:[{archivedAt:null},{archivedAt:{gt:date}}]},
   orderBy:{createdAt:'asc'}
  });
  const accountRows=await Promise.all(accounts.map(async account=>{
   const total=await this.prisma.ledgerEntry.aggregate({
    where:{accountId:account.id,transaction:{status:'POSTED',occurredAt:{lte:date}}},
    _sum:{amount:true}
   });
   return {id:account.id,name:account.name,type:account.type,currency:account.currency,balance:(total._sum.amount??new Prisma.Decimal(0)).toFixed(4)};
  }));
  const debts=await this.prisma.debt.findMany({
   where:{userId,createdAt:{lte:date},borrowedAt:{lte:date}},
   include:{payments:{where:{paymentDate:{lte:date}}}},
   orderBy:{createdAt:'asc'}
  });
  const debtRows=debts.map(debt=>{
   const paid=debt.payments.reduce((sum,p)=>sum.plus(p.amount),new Prisma.Decimal(0));
   const totalAmount=new Prisma.Decimal(debt.amount).plus(debt.interestAmount);
   const outstanding=Prisma.Decimal.max(new Prisma.Decimal(0),totalAmount.minus(paid));
   return {id:debt.id,personName:debt.personName,direction:debt.direction,currency:debt.currency,amount:debt.amount.toFixed(4),interestAmount:debt.interestAmount.toFixed(4),totalAmount:totalAmount.toFixed(4),paid:paid.toFixed(4),outstanding:outstanding.toFixed(4)};
  });
  const currencies=[...new Set([...accountRows.map(x=>x.currency),...debtRows.map(x=>x.currency)])].sort();
  const totals=currencies.map(currency=>{
   const accountAssets=accountRows.filter(x=>x.currency===currency).reduce((s,x)=>s.plus(x.balance),new Prisma.Decimal(0));
   const receivables=debtRows.filter(x=>x.currency===currency&&x.direction==='OWED_TO_ME').reduce((s,x)=>s.plus(x.outstanding),new Prisma.Decimal(0));
   const liabilities=debtRows.filter(x=>x.currency===currency&&x.direction==='I_OWE').reduce((s,x)=>s.plus(x.outstanding),new Prisma.Decimal(0));
   const assets=accountAssets.plus(receivables);
   return {currency,accountAssets:accountAssets.toFixed(4),receivables:receivables.toFixed(4),assets:assets.toFixed(4),liabilities:liabilities.toFixed(4),equity:assets.minus(liabilities).toFixed(4)};
  });
  return {asOf:date.toISOString(),totals,accounts:accountRows,debts:debtRows,methodology:'Assets comprise account balances and outstanding receivables. Liabilities comprise outstanding debts you owe. Equity is assets less liabilities. Currencies are reported separately without conversion. Savings goals are not added separately because their funds are already included in account balances. Unrecorded cash, property, investments and other assets are excluded.'};
 }

 async netWorthSummary(userId:string){
  const accounts=await this.prisma.financialAccount.findMany({where:{userId,archivedAt:null},orderBy:{createdAt:'asc'}});
  const accountRows=await Promise.all(accounts.map(async account=>({id:account.id,name:account.name,type:account.type,currency:account.currency,balance:(await this.balance(this.prisma,account.id)).toFixed(4)})));
  const debts=await this.prisma.debt.findMany({where:{userId},include:{payments:true},orderBy:{createdAt:'desc'}});
  const debtRows=debts.map(debt=>{
   const paid=debt.payments.reduce((sum,p)=>sum.plus(p.amount),new Prisma.Decimal(0));
   const totalAmount=new Prisma.Decimal(debt.amount).plus(debt.interestAmount);
   const outstanding=Prisma.Decimal.max(new Prisma.Decimal(0),totalAmount.minus(paid));
   return {id:debt.id,personName:debt.personName,direction:debt.direction,currency:debt.currency,amount:debt.amount.toFixed(4),interestAmount:debt.interestAmount.toFixed(4),totalAmount:totalAmount.toFixed(4),paid:paid.toFixed(4),outstanding:outstanding.toFixed(4),status:outstanding.lte(0)?'SETTLED':'OPEN'};
  });
  const currencies=[...new Set([...accountRows.map(x=>x.currency),...debtRows.map(x=>x.currency)])].sort();
  const totals=currencies.map(currency=>{
   const accountAssets=accountRows.filter(x=>x.currency===currency).reduce((s,x)=>s.plus(x.balance),new Prisma.Decimal(0));
   const receivables=debtRows.filter(x=>x.currency===currency&&x.direction==='OWED_TO_ME').reduce((s,x)=>s.plus(x.outstanding),new Prisma.Decimal(0));
   const liabilities=debtRows.filter(x=>x.currency===currency&&x.direction==='I_OWE').reduce((s,x)=>s.plus(x.outstanding),new Prisma.Decimal(0));
   const assets=accountAssets.plus(receivables);
   return {currency,accountAssets:accountAssets.toFixed(4),receivables:receivables.toFixed(4),assets:assets.toFixed(4),liabilities:liabilities.toFixed(4),netWorth:assets.minus(liabilities).toFixed(4)};
  });
  return {asOf:new Date().toISOString(),totals,accounts:accountRows,debts:debtRows,methodology:'Net worth includes balances in active accounts plus outstanding receivables, less outstanding debts you owe. Currencies are reported separately; no exchange-rate conversion is applied. Unrecorded cash, property, investments and other assets are excluded.'};
 }

 async listAccounts(userId:string){
  const accounts=await this.prisma.financialAccount.findMany({where:{userId,archivedAt:null},orderBy:{createdAt:'asc'}});
  return Promise.all(accounts.map(async a=>({ ...a,balance:(await this.balance(this.prisma,a.id)).toFixed(4) })));
 }
 async createAccount(userId:string,input:{name:string;type:string;currency:string}){
  const currency=input.currency.trim().toUpperCase();
  if(!/^[A-Z]{3}$/.test(currency))throw new BadRequestException('Sarafu lazima iwe na herufi 3, mfano TZS.');
  return this.prisma.financialAccount.create({data:{userId,name:input.name.trim(),type:input.type as any,currency}});
 }

 async setAccountLogo(userId:string,id:string,logoPath:string){
  const account=await this.prisma.financialAccount.findFirst({where:{id,userId,archivedAt:null}});
  if(!account)throw new NotFoundException('Account not found.');
  return this.prisma.financialAccount.update({where:{id},data:{logoPath}});
 }
 async removeAccountLogo(userId:string,id:string){
  const account=await this.prisma.financialAccount.findFirst({where:{id,userId,archivedAt:null}});
  if(!account)throw new NotFoundException('Account not found.');
  return this.prisma.financialAccount.update({where:{id},data:{logoPath:null}});
 }

 async updateAccount(userId:string,id:string,input:{name?:string;type?:string;currency?:string}){
  await this.ownedAccount(userId,id);
  const data:any={};
  if(input.name!==undefined)data.name=input.name.trim();
  if(input.type!==undefined)data.type=input.type;
  if(input.currency!==undefined){const c=input.currency.trim().toUpperCase();if(!/^[A-Z]{3}$/.test(c))throw new BadRequestException('Currency must be a three-letter code.');const existing=await this.prisma.ledgerEntry.findFirst({where:{accountId:id}});if(existing)throw new BadRequestException('Currency cannot be changed after the account has transactions.');data.currency=c;}
  return this.prisma.financialAccount.update({where:{id},data});
 }
 async archiveAccount(userId:string,id:string){
  const account=await this.ownedAccount(userId,id);
  return this.prisma.financialAccount.update({where:{id:account.id},data:{archivedAt:new Date()}});
 }
 async openingBalance(userId:string,id:string,input:{amount:string;occurredAt?:string;description?:string}){
  const amount=this.decimal(input.amount);
  return this.prisma.$transaction(async tx=>{
   await tx.$queryRaw`SELECT id FROM financial_accounts WHERE id = ${id}::uuid AND user_id = ${userId}::uuid FOR UPDATE`;
   const account=await this.ownedAccount(userId,id,tx);
   const existing=await tx.ledgerEntry.findFirst({where:{accountId:id,transaction:{type:'OPENING_BALANCE'}}});
   if(existing)throw new ConflictException('Salio la mwanzo limeshawekwa kwa akaunti hii.');
   const transaction=await tx.financialTransaction.create({data:{userId,idempotencyKey:`opening-${id}`,type:'OPENING_BALANCE',status:'POSTED',description:input.description||'Opening balance',amount,currency:account.currency,occurredAt:input.occurredAt?new Date(input.occurredAt):new Date()}});
   await tx.ledgerEntry.create({data:{transactionId:transaction.id,accountId:id,amount,currency:account.currency}});
   return {transaction,balance:(await this.balance(tx,id)).toFixed(4)};
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
 }
 async createMoneyTransaction(userId:string,type:'INCOME'|'EXPENSE',input:any){
  const amount=this.decimal(input.amount);
  return this.prisma.$transaction(async tx=>{
   await tx.$queryRaw`SELECT id FROM financial_accounts WHERE id = ${input.accountId}::uuid AND user_id = ${userId}::uuid FOR UPDATE`;
   const account=await this.ownedAccount(userId,input.accountId,tx);
   const existing=await tx.financialTransaction.findUnique({where:{userId_idempotencyKey:{userId,idempotencyKey:input.idempotencyKey}}});
   if(existing)return existing;
   if(input.categoryId){const cat=await tx.category.findFirst({where:{id:input.categoryId,userId,kind:type}});if(!cat)throw new BadRequestException('Invalid category for this transaction type.');}
   const signed=type==='INCOME'?amount:amount.negated();
   const balance=await this.balance(tx,account.id);
   if(type==='EXPENSE'&&balance.lt(amount))throw new BadRequestException('Salio halitoshi. PesaTrack hairuhusu overdraft.');
   const tr=await tx.financialTransaction.create({data:{userId,idempotencyKey:input.idempotencyKey,type,status:'POSTED',description:input.description,categoryId:input.categoryId||null,amount,currency:account.currency,occurredAt:input.occurredAt?new Date(input.occurredAt):new Date()}});
   await tx.ledgerEntry.create({data:{transactionId:tr.id,accountId:account.id,amount:signed,currency:account.currency}});
   return tr;
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
 }
 async transfer(userId:string,input:any){
  const amount=this.decimal(input.amount);
  if(input.sourceAccountId===input.destinationAccountId)throw new BadRequestException('Chagua akaunti mbili tofauti.');
  return this.prisma.$transaction(async tx=>{
   const ids=[input.sourceAccountId,input.destinationAccountId].sort();
   for(const id of ids)await tx.$queryRaw`SELECT id FROM financial_accounts WHERE id = ${id}::uuid AND user_id = ${userId}::uuid FOR UPDATE`;
   const source=await this.ownedAccount(userId,input.sourceAccountId,tx);
   const dest=await this.ownedAccount(userId,input.destinationAccountId,tx);
   if(source.currency!==dest.currency)throw new BadRequestException('Kwa sasa transfer inahitaji akaunti ziwe na sarafu moja. Uhamisho wa sarafu tofauti utaongezwa kwenye hatua inayofuata.');
   const existing=await tx.financialTransaction.findUnique({where:{userId_idempotencyKey:{userId,idempotencyKey:input.idempotencyKey}}});
   if(existing)return existing;
   const balance=await this.balance(tx,source.id);
   if(balance.lt(amount))throw new BadRequestException('Salio halitoshi kufanya transfer.');
   const tr=await tx.financialTransaction.create({data:{userId,idempotencyKey:input.idempotencyKey,type:'TRANSFER',status:'POSTED',description:input.description||'Account transfer',amount,currency:source.currency,occurredAt:input.occurredAt?new Date(input.occurredAt):new Date()}});
   await tx.ledgerEntry.createMany({data:[
    {transactionId:tr.id,accountId:source.id,amount:amount.negated(),currency:source.currency},
    {transactionId:tr.id,accountId:dest.id,amount,currency:dest.currency},
   ]});
   return tr;
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
 }

 async listSavingsGoals(userId:string){
  const goals=await this.prisma.savingsGoal.findMany({where:{userId},include:{account:{select:{id:true,name:true,type:true}},contributions:{orderBy:{createdAt:'desc'}}},orderBy:{createdAt:'desc'}});
  return goals.map(g=>{const saved=g.contributions.reduce((sum,c)=>sum.plus(c.amount),new Prisma.Decimal(0));const target=new Prisma.Decimal(g.targetAmount);return {...g,savedAmount:saved.toFixed(4),remaining:target.minus(saved).gt(0)?target.minus(saved).toFixed(4):'0.0000',percentage:target.gt(0)?Number(saved.div(target).mul(100).toFixed(1)):0,contributionCount:g.contributions.length};});
 }
 async createSavingsGoal(userId:string,input:{name:string;accountId:string;targetAmount:string;currency:string;targetDate?:string;notes?:string}){
  const targetAmount=this.decimal(input.targetAmount);const name=input.name.trim();const currency=input.currency.trim().toUpperCase();
  if(!name)throw new BadRequestException('Goal name is required.');if(!/^[A-Z]{3}$/.test(currency))throw new BadRequestException('Invalid currency.');
  const account=await this.ownedAccount(userId,input.accountId);if(account.currency!==currency)throw new BadRequestException('Goal currency must match the selected savings account.');
  return this.prisma.savingsGoal.create({data:{userId,accountId:account.id,name,targetAmount,currency,targetDate:input.targetDate?new Date(input.targetDate):null,notes:input.notes||null},include:{account:{select:{id:true,name:true}}}});
 }
 async contributeSavingsGoal(userId:string,id:string,input:{sourceAccountId:string;destinationAccountId:string;amount:string;idempotencyKey:string;occurredAt?:string}){
  const amount=this.decimal(input.amount);
  if(amount.lte(0))throw new BadRequestException('Contribution amount must be greater than zero.');
  if(!input.sourceAccountId||!input.destinationAccountId)throw new BadRequestException('Select both source and destination accounts.');
  if(input.sourceAccountId===input.destinationAccountId)throw new BadRequestException('Source and destination accounts must be different.');
  return this.prisma.$transaction(async tx=>{
   const existing=await tx.financialTransaction.findUnique({where:{userId_idempotencyKey:{userId,idempotencyKey:input.idempotencyKey}}});if(existing)return existing;
   await tx.$queryRaw`SELECT id FROM savings_goals WHERE id = ${id}::uuid AND user_id = ${userId}::uuid FOR UPDATE`;
   const goal=await tx.savingsGoal.findFirst({where:{id,userId},include:{contributions:true}});if(!goal)throw new NotFoundException('Savings goal not found.');
   if(goal.contributions.reduce((n,c)=>n.plus(c.amount),new Prisma.Decimal(0)).gte(goal.targetAmount))throw new BadRequestException('Savings goal has already reached its target.');
   const ids=[input.sourceAccountId,input.destinationAccountId].sort();
   for(const accountId of ids)await tx.$queryRaw`SELECT id FROM financial_accounts WHERE id = ${accountId}::uuid AND user_id = ${userId}::uuid FOR UPDATE`;
   const source=await this.ownedAccount(userId,input.sourceAccountId,tx);
   const destination=await this.ownedAccount(userId,input.destinationAccountId,tx);
   if(source.currency!==goal.currency||destination.currency!==goal.currency)throw new BadRequestException('Source and destination accounts must use the savings goal currency.');
   const balance=await this.balance(tx,source.id);if(balance.lt(amount))throw new BadRequestException('Insufficient source account balance.');
   const tr=await tx.financialTransaction.create({data:{userId,idempotencyKey:input.idempotencyKey,type:'TRANSFER',status:'POSTED',description:`Savings contribution - ${goal.name}`,amount,currency:goal.currency,occurredAt:input.occurredAt?new Date(input.occurredAt):new Date()}});
   await tx.ledgerEntry.createMany({data:[
    {transactionId:tr.id,accountId:source.id,amount:amount.negated(),currency:goal.currency},
    {transactionId:tr.id,accountId:destination.id,amount,currency:goal.currency},
   ]});
   await tx.savingsContribution.create({data:{goalId:goal.id,transactionId:tr.id,amount,currency:goal.currency}});
   return tr;
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
 }
 async deleteSavingsGoal(userId:string,id:string){const goal=await this.prisma.savingsGoal.findFirst({where:{id,userId},include:{contributions:true}});if(!goal)throw new NotFoundException('Savings goal not found.');if(goal.contributions.length)throw new BadRequestException('A goal with contributions cannot be deleted. Archive it in a future release instead.');await this.prisma.savingsGoal.delete({where:{id}});return {success:true};}

 async listBudgets(userId:string,month?:string){
  const value=month||new Date().toISOString().slice(0,7);
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(value))throw new BadRequestException('Month must use YYYY-MM format.');
  const [year,mon]=value.split('-').map(Number);
  const start=new Date(Date.UTC(year,mon-1,1));
  const end=new Date(Date.UTC(year,mon,1));
  const rows=await this.prisma.budget.findMany({where:{userId,monthStart:start},include:{category:{select:{id:true,name:true}}},orderBy:{category:{name:'asc'}}});
  return Promise.all(rows.map(async b=>{
   const aggregate=await this.prisma.financialTransaction.aggregate({where:{userId,status:'POSTED',type:'EXPENSE',categoryId:b.categoryId,currency:b.currency,occurredAt:{gte:start,lt:end}},_sum:{amount:true},_count:{_all:true}});
   const spent=aggregate._sum.amount||new Prisma.Decimal(0);
   const amount=new Prisma.Decimal(b.amount);
   const percent=amount.gt(0)?Number(spent.div(amount).mul(100).toFixed(1)):0;
   return {...b,spent:spent.toFixed(4),remaining:amount.minus(spent).toFixed(4),percentage:percent,transactionCount:aggregate._count._all,alert:percent>=100?'EXCEEDED':percent>=80?'WARNING':percent>=50?'NOTICE':'OK'};
  }));
 }
 async budgetInsights(userId:string,month?:string){
  const value=month||new Date().toISOString().slice(0,7);
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(value))throw new BadRequestException('Month must use YYYY-MM format.');
  const [year,mon]=value.split('-').map(Number);
  const start=new Date(Date.UTC(year,mon-1,1));
  const end=new Date(Date.UTC(year,mon,1));
  const now=new Date();
  const isCurrent=now>=start&&now<end;
  const asOf=isCurrent?now:new Date(end.getTime()-1);
  const elapsedDays=Math.max(1,Math.min(new Date(Date.UTC(year,mon,0)).getUTCDate(),asOf.getUTCDate()));
  const daysInMonth=new Date(Date.UTC(year,mon,0)).getUTCDate();
  const transactions=await this.prisma.financialTransaction.findMany({where:{userId,status:'POSTED',type:'EXPENSE',occurredAt:{gte:start,lt:end}},select:{amount:true,currency:true,occurredAt:true,categoryId:true,category:{select:{name:true}}},orderBy:{occurredAt:'asc'}});
  const daily=new Map<string,Map<string,number>>();
  const totals=new Map<string,number>();
  const categoryTotals=new Map<string,{name:string;currency:string;amount:number;count:number}>();
  for(const tx of transactions){
   const amount=Number(tx.amount);const day=tx.occurredAt.toISOString().slice(0,10);
   totals.set(tx.currency,(totals.get(tx.currency)||0)+amount);
   if(!daily.has(tx.currency))daily.set(tx.currency,new Map());
   const dm=daily.get(tx.currency)!;dm.set(day,(dm.get(day)||0)+amount);
   const key=`${tx.currency}:${tx.categoryId||'uncategorized'}`;const current=categoryTotals.get(key)||{name:tx.category?.name||'Uncategorized',currency:tx.currency,amount:0,count:0};current.amount+=amount;current.count++;categoryTotals.set(key,current);
  }
  const budgets=await this.listBudgets(userId,value);
  const currencies=[...new Set([...totals.keys(),...budgets.map((b:any)=>b.currency)])];
  const summaries=currencies.map(currency=>{
   const spent=totals.get(currency)||0;const budget=budgets.filter((b:any)=>b.currency===currency).reduce((n:number,b:any)=>n+Number(b.amount),0);
   const projected=isCurrent?spent/elapsedDays*daysInMonth:spent;
   return {currency,spent:Number(spent.toFixed(2)),budget:Number(budget.toFixed(2)),remaining:Number((budget-spent).toFixed(2)),projected:Number(projected.toFixed(2)),dailyAverage:Number((spent/elapsedDays).toFixed(2)),dailyAllowance:Number((Math.max(0,budget-spent)/Math.max(1,daysInMonth-elapsedDays)).toFixed(2)),percentage:budget>0?Number((spent/budget*100).toFixed(1)):0};
  });
  const topCategories=[...categoryTotals.values()].sort((a,b)=>b.amount-a.amount).slice(0,5);
  return {month:value,elapsedDays,daysInMonth,isCurrent,summaries,daily:[...daily.entries()].map(([currency,values])=>({currency,values:[...values.entries()].map(([date,amount])=>({date,amount:Number(amount.toFixed(2))}))})),topCategories};
 }
 async saveBudget(userId:string,input:{categoryId:string;amount:string;currency:string;month:string}){
  const amount=this.decimal(input.amount);
  const currency=input.currency.trim().toUpperCase();
  if(!/^[A-Z]{3}$/.test(currency)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(input.month))throw new BadRequestException('Invalid currency or month.');
  const category=await this.prisma.category.findFirst({where:{id:input.categoryId,userId,kind:'EXPENSE',isArchived:false}});
  if(!category)throw new BadRequestException('Choose an active expense category.');
  const [year,mon]=input.month.split('-').map(Number);const monthStart=new Date(Date.UTC(year,mon-1,1));
  return this.prisma.budget.upsert({where:{userId_categoryId_currency_monthStart:{userId,categoryId:input.categoryId,currency,monthStart}},create:{userId,categoryId:input.categoryId,currency,amount,monthStart},update:{amount}});
 }
 async deleteBudget(userId:string,id:string){
  const row=await this.prisma.budget.findFirst({where:{id,userId}});if(!row)throw new NotFoundException('Budget not found.');
  await this.prisma.budget.delete({where:{id}});return {success:true};
 }
 async getCashFlowForecast(userId:string,currencyInput:string,monthsInput:string){
  const currency=(currencyInput||'TZS').trim().toUpperCase();
  if(!/^[A-Z]{3}$/.test(currency))throw new BadRequestException('Currency must be a three-letter code.');
  const months=Number(monthsInput||6);
  if(![3,6,12].includes(months))throw new BadRequestException('Forecast horizon must be 3, 6 or 12 months.');
  const now=new Date();
  const historyStart=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-6,1));
  const [transactions,accounts]=await Promise.all([
   this.prisma.financialTransaction.findMany({where:{userId,status:'POSTED',currency,type:{in:['INCOME','EXPENSE']},occurredAt:{gte:historyStart,lte:now}},select:{type:true,amount:true,occurredAt:true},orderBy:{occurredAt:'asc'}}),
   this.prisma.financialAccount.findMany({where:{userId,currency,archivedAt:null},select:{id:true}})
  ]);
  const accountIds=accounts.map(a=>a.id);
  const balanceAgg=accountIds.length?await this.prisma.ledgerEntry.aggregate({where:{accountId:{in:accountIds}},_sum:{amount:true}}):{_sum:{amount:null}} as any;
  const startingBalance=Number(balanceAgg._sum.amount||0);
  const monthly=Array.from({length:7},(_,i)=>{
   const date=new Date(Date.UTC(historyStart.getUTCFullYear(),historyStart.getUTCMonth()+i,1));
   const year=date.getUTCFullYear(),month=date.getUTCMonth();
   const rows=transactions.filter(t=>{const d=new Date(t.occurredAt);return d.getUTCFullYear()===year&&d.getUTCMonth()===month;});
   const income=rows.filter(t=>t.type==='INCOME').reduce((n,t)=>n+Number(t.amount),0);
   const expenses=rows.filter(t=>t.type==='EXPENSE').reduce((n,t)=>n+Number(t.amount),0);
   const isCurrentMonth=year===now.getUTCFullYear()&&month===now.getUTCMonth();
   const daysInMonth=new Date(Date.UTC(year,month+1,0)).getUTCDate();
   const runRateFactor=isCurrentMonth?daysInMonth/Math.max(now.getUTCDate(),1):1;
   return {month:date.toLocaleDateString('en',{month:'short',year:'numeric',timeZone:'UTC'}),income,expenses,net:income-expenses,hasActivity:rows.length>0,runRateFactor};
  });
  const recentWindow=monthly.slice(-3);
  const firstActiveIndex=recentWindow.findIndex(m=>m.hasActivity);
  const forecastWindow=firstActiveIndex>=0?recentWindow.slice(firstActiveIndex):[];
  const monthsWithActivity=forecastWindow.filter(m=>m.hasActivity).length;
  const divisor=Math.max(forecastWindow.length,1);
  const avgIncome=forecastWindow.reduce((n,m)=>n+m.income*m.runRateFactor,0)/divisor;
  const avgExpenses=forecastWindow.reduce((n,m)=>n+m.expenses*m.runRateFactor,0)/divisor;
  const hasData=monthsWithActivity>0;
  let projectedBalance=startingBalance;
  const projection=Array.from({length:months},(_,i)=>{
   const date=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+i+1,1));
   const income=avgIncome,expenses=avgExpenses,net=income-expenses;
   projectedBalance+=net;
   return {month:date.toLocaleDateString('en',{month:'short',year:'numeric',timeZone:'UTC'}),income,expenses,net,projectedBalance};
  });
  return {currency,horizonMonths:months,startingBalance,averageMonthlyIncome:avgIncome,averageMonthlyExpenses:avgExpenses,averageMonthlyNet:avgIncome-avgExpenses,history:monthly,projection,monthsWithActivity,hasData,method:'Average over the recent 1–3 calendar months since activity began in the forecast window; a partial current month is converted to a monthly run rate.',limitations:hasData?(forecastWindow.length<3?'Limited history: fewer than 3 calendar months are available, so treat this estimate cautiously. ':'Forecast assumes recent average income and expenses continue. ')+'Irregular future events and unrecorded commitments are not included.':'Not enough recorded income or expense history to create a reliable forecast.'};
 }

 async classifyCashFlowTransaction(userId:string,id:string,classification:'OPERATING'|'INVESTING'|'FINANCING'|'NON_CASH'|'EXCLUDED'|null){
  const transaction=await this.prisma.financialTransaction.findFirst({where:{id,userId,status:'POSTED'}});
  if(!transaction)throw new NotFoundException('Posted transaction not found.');
  return this.prisma.financialTransaction.update({where:{id},data:{cashFlowClassification:classification}});
 }
 async listTransactions(userId:string,limit=100){
  return this.prisma.financialTransaction.findMany({where:{userId,status:'POSTED'},include:{category:true, debtPayment:{include:{debt:{select:{direction:true}}}}, originatedDebt:{select:{direction:true}}, ledger:{include:{account:{select:{id:true,name:true,type:true,currency:true}}}}},orderBy:{occurredAt:'desc'},take:Math.min(Math.max(limit,1),200)});
 }
 async listRecurringBills(userId:string){
  return this.prisma.recurringBill.findMany({where:{userId},include:{account:{select:{id:true,name:true,currency:true}},category:{select:{id:true,name:true}}},orderBy:{nextDueDate:'asc'}});
 }
 async createRecurringBill(userId:string,input:any){
  const amount=this.decimal(input.amount);const account=await this.ownedAccount(userId,input.accountId);
  if(account.currency!==input.currency)throw new BadRequestException('Currency must match the selected account.');
  const category=await this.prisma.category.findFirst({where:{id:input.categoryId,userId,kind:'EXPENSE',isArchived:false}});
  if(!category)throw new BadRequestException('Choose a valid expense category.');
  if(!['WEEKLY','MONTHLY','QUARTERLY','YEARLY'].includes(input.frequency))throw new BadRequestException('Invalid recurrence frequency.');
  return this.prisma.recurringBill.create({data:{userId,accountId:account.id,categoryId:category.id,name:input.name.trim(),amount,currency:account.currency,frequency:input.frequency,nextDueDate:new Date(input.nextDueDate),notes:input.notes||null},include:{account:true,category:true}});
 }
 async toggleRecurringBill(userId:string,id:string,isActive:boolean){
  const row=await this.prisma.recurringBill.findFirst({where:{id,userId}});if(!row)throw new NotFoundException('Recurring bill not found.');
  return this.prisma.recurringBill.update({where:{id},data:{isActive}});
 }
 async deleteRecurringBill(userId:string,id:string){const row=await this.prisma.recurringBill.findFirst({where:{id,userId}});if(!row)throw new NotFoundException('Recurring bill not found.');await this.prisma.recurringBill.delete({where:{id}});return {success:true};}
 async payRecurringBill(userId:string,id:string,input:{idempotencyKey:string;paidAt?:string}){
  return this.prisma.$transaction(async tx=>{
   const bill=await tx.recurringBill.findFirst({where:{id,userId,isActive:true},include:{account:true,category:true}});if(!bill)throw new NotFoundException('Active recurring bill not found.');
   const existing=await tx.financialTransaction.findUnique({where:{userId_idempotencyKey:{userId,idempotencyKey:input.idempotencyKey}}});if(existing)return existing;
   await tx.$queryRaw`SELECT id FROM financial_accounts WHERE id = ${bill.accountId}::uuid AND user_id = ${userId}::uuid FOR UPDATE`;
   const balance=await this.balance(tx,bill.accountId);if(balance.lt(bill.amount))throw new BadRequestException('Insufficient account balance.');
   const paidAt=input.paidAt?new Date(input.paidAt):new Date();
   const tr=await tx.financialTransaction.create({data:{userId,idempotencyKey:input.idempotencyKey,type:'EXPENSE',status:'POSTED',description:`Recurring bill: ${bill.name}`,amount:bill.amount,currency:bill.currency,categoryId:bill.categoryId,occurredAt:paidAt}});
   await tx.ledgerEntry.create({data:{transactionId:tr.id,accountId:bill.accountId,amount:bill.amount.negated(),currency:bill.currency}});
   const next=new Date(bill.nextDueDate);if(bill.frequency==='WEEKLY')next.setDate(next.getDate()+7);else if(bill.frequency==='MONTHLY')next.setMonth(next.getMonth()+1);else if(bill.frequency==='QUARTERLY')next.setMonth(next.getMonth()+3);else next.setFullYear(next.getFullYear()+1);
   await tx.recurringBill.update({where:{id},data:{nextDueDate:next}});return tr;
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
 }


 async financialIntelligence(userId:string, days=90){
  const windowDays=Math.min(365,Math.max(30,Number.isFinite(days)?Math.floor(days):90));
  const from=new Date(); from.setHours(0,0,0,0); from.setDate(from.getDate()-windowDays+1);
  const transactions=await this.prisma.financialTransaction.findMany({
   where:{userId,status:'POSTED',occurredAt:{gte:from},type:{in:['INCOME','EXPENSE']}},
   select:{id:true,type:true,amount:true,currency:true,occurredAt:true,description:true,category:{select:{name:true}}},
   orderBy:{occurredAt:'asc'}
  });
  const currencies=[...new Set(transactions.map(t=>t.currency))].sort();
  const byCurrency=currencies.map(currency=>{
   const rows=transactions.filter(t=>t.currency===currency);
   const income=rows.filter(t=>t.type==='INCOME').reduce((a,t)=>a.plus(t.amount),new Prisma.Decimal(0));
   const expenses=rows.filter(t=>t.type==='EXPENSE').reduce((a,t)=>a.plus(t.amount),new Prisma.Decimal(0));
   const net=income.minus(expenses);
   const monthly=new Map<string,{income:Prisma.Decimal;expenses:Prisma.Decimal}>();
   for(const t of rows){const key=`${t.occurredAt.getFullYear()}-${String(t.occurredAt.getMonth()+1).padStart(2,'0')}`;const v=monthly.get(key)||{income:new Prisma.Decimal(0),expenses:new Prisma.Decimal(0)};if(t.type==='INCOME')v.income=v.income.plus(t.amount);else v.expenses=v.expenses.plus(t.amount);monthly.set(key,v);}
   const categoryTotals=new Map<string,Prisma.Decimal>();
   for(const t of rows.filter(x=>x.type==='EXPENSE')){const key=t.category?.name||'Uncategorized';categoryTotals.set(key,(categoryTotals.get(key)||new Prisma.Decimal(0)).plus(t.amount));}
   const topCategories=[...categoryTotals.entries()].sort((a,b)=>b[1].comparedTo(a[1])).slice(0,5).map(([category,amount])=>({category,amount:amount.toFixed(2)}));
   const monthlyRows=[...monthly.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([month,v])=>({month,income:v.income.toFixed(2),expenses:v.expenses.toFixed(2),net:v.income.minus(v.expenses).toFixed(2)}));
   const savingsRate=income.gt(0)?net.div(income).mul(100):null;
   return {currency,periodDays:windowDays,totalIncome:income.toFixed(2),totalExpenses:expenses.toFixed(2),netCashFlow:net.toFixed(2),savingsRatePercent:savingsRate?.toDecimalPlaces(1).toFixed(1)??null,transactionCount:rows.length,topExpenseCategories:topCategories,monthly:monthlyRows};
  });
  const insights:string[]=[];
  for(const c of byCurrency){
   const income=new Prisma.Decimal(c.totalIncome), expenses=new Prisma.Decimal(c.totalExpenses), net=new Prisma.Decimal(c.netCashFlow);
   if(c.transactionCount===0)insights.push(`Hakuna miamala ya mapato au matumizi ya ${c.currency} katika siku ${windowDays} zilizopita.`);
   else if(net.lt(0))insights.push(`Matumizi ya ${c.currency} yamezidi mapato kwa kipindi hiki. Kagua makundi yenye matumizi makubwa.`);
   else if(income.gt(0)&&expenses.div(income).gte('0.8'))insights.push(`Matumizi ya ${c.currency} yamefikia angalau 80% ya mapato katika kipindi hiki.`);
   else if(income.gt(0))insights.push(`Mtiririko wa ${c.currency} ni chanya katika kipindi hiki.`);
   if(c.topExpenseCategories.length)insights.push(`Kundi lenye matumizi makubwa zaidi kwa ${c.currency}: ${c.topExpenseCategories[0].category}.`);
  }
  return {generatedAt:new Date().toISOString(),period:{from:from.toISOString().slice(0,10),to:new Date().toISOString().slice(0,10),days:windowDays},currencies:byCurrency,insights,methodology:'Rule-based analysis of posted INCOME and EXPENSE transactions only. Transfers, adjustments, debt principal classifications and other currencies are not combined. This is not an AI-generated financial recommendation.'};
 }

}
