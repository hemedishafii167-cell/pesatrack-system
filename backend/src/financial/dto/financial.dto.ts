import { IsDateString, IsEnum, IsNumberString, IsOptional, IsString, Length, MaxLength, MinLength } from 'class-validator';
export class CreateAccountDto {
 @IsString() @MinLength(2) @MaxLength(100) name!:string;
 @IsEnum(['BANK','MOBILE_MONEY','CASH','SAVINGS','OTHER']) type!: 'BANK'|'MOBILE_MONEY'|'CASH'|'SAVINGS'|'OTHER';
 @IsString() @Length(3,3) currency!:string;
}
export class OpeningBalanceDto {
 @IsNumberString() amount!:string;
 @IsOptional() @IsDateString() occurredAt?:string;
 @IsOptional() @IsString() @MaxLength(500) description?:string;
}
export class MoneyTransactionDto {
 @IsString() accountId!:string;
 @IsNumberString() amount!:string;
 @IsOptional() @IsString() @MaxLength(500) description?:string;
 @IsOptional() @IsString() categoryId?:string;
 @IsOptional() @IsDateString() occurredAt?:string;
 @IsString() @MinLength(8) @MaxLength(120) idempotencyKey!:string;
}
export class TransferDto {
 @IsString() sourceAccountId!:string;
 @IsString() destinationAccountId!:string;
 @IsNumberString() amount!:string;
 @IsOptional() @IsString() @MaxLength(500) description?:string;
 @IsOptional() @IsDateString() occurredAt?:string;
 @IsString() @MinLength(8) @MaxLength(120) idempotencyKey!:string;
}

export class CreateCategoryDto {
 @IsString() @MinLength(2) @MaxLength(80) name!:string;
 @IsEnum(['INCOME','EXPENSE']) kind!:'INCOME'|'EXPENSE';
}

export class UpdateAccountDto {
 @IsOptional() @IsString() @MinLength(2) @MaxLength(100) name?:string;
 @IsOptional() @IsEnum(['BANK','MOBILE_MONEY','CASH','SAVINGS','OTHER']) type?: 'BANK'|'MOBILE_MONEY'|'CASH'|'SAVINGS'|'OTHER';
 @IsOptional() @IsString() @Length(3,3) currency?:string;
}

export class CreateDebtDto {
 @IsString() @MinLength(2) @MaxLength(120) personName!:string;
 @IsEnum(['I_OWE','OWED_TO_ME']) direction!:'I_OWE'|'OWED_TO_ME';
 @IsNumberString() amount!:string;
 @IsOptional() @IsNumberString() interestAmount?:string;
 @IsString() @Length(3,3) currency!:string;
 @IsString() accountId!:string;
 @IsString() @MinLength(8) @MaxLength(120) idempotencyKey!:string;
 @IsOptional() @IsDateString() dueDate?:string;
 @IsOptional() @IsDateString() borrowedAt?:string;
 @IsOptional() @IsString() @MaxLength(500) notes?:string;
}

export class UpdateCategoryDto {
 @IsOptional() @IsString() @MinLength(2) @MaxLength(80) name?:string;
}

export class DebtPaymentDto {
 @IsString() accountId!:string;
 @IsNumberString() amount!:string;
 @IsString() @MinLength(8) @MaxLength(120) idempotencyKey!:string;
 @IsOptional() @IsDateString() paymentDate?:string;
 @IsOptional() @IsString() @MaxLength(500) description?:string;
}

export class GiveMoneyDto {
 @IsString() @MinLength(2) @MaxLength(120) recipientName!:string;
 @IsString() accountId!:string;
 @IsNumberString() amount!:string;
 @IsOptional() @IsNumberString() interestAmount?:string;
 @IsEnum(['LOAN','GIFT','DONATION','OTHER']) type!:'LOAN'|'GIFT'|'DONATION'|'OTHER';
 @IsOptional() @IsString() @MaxLength(500) purpose?:string;
 @IsOptional() @IsDateString() occurredAt?:string;
 @IsOptional() @IsDateString() dueDate?:string;
 @IsString() @MinLength(8) @MaxLength(120) idempotencyKey!:string;
}

export class UpsertBudgetDto {
 @IsString() categoryId!:string;
 @IsNumberString() amount!:string;
 @IsString() @Length(3,3) currency!:string;
 @IsString() @Length(7,7) month!:string;
}


export class CreateSavingsGoalDto {
 @IsString() @MinLength(2) @MaxLength(120) name!:string;
 @IsString() accountId!:string;
 @IsNumberString() targetAmount!:string;
 @IsString() @Length(3,3) currency!:string;
 @IsOptional() @IsDateString() targetDate?:string;
 @IsOptional() @IsString() @MaxLength(500) notes?:string;
}
export class SavingsContributionDto {
 @IsString() sourceAccountId!:string;
 @IsString() destinationAccountId!:string;
 @IsNumberString() amount!:string;
 @IsString() @MinLength(8) @MaxLength(120) idempotencyKey!:string;
 @IsOptional() @IsDateString() occurredAt?:string;
}

export class CreateRecurringBillDto {
 @IsString() @MinLength(2) @MaxLength(120) name!:string;
 @IsString() accountId!:string; @IsString() categoryId!:string;
 @IsNumberString() amount!:string; @IsString() @Length(3,3) currency!:string;
 @IsEnum(['WEEKLY','MONTHLY','QUARTERLY','YEARLY']) frequency!:'WEEKLY'|'MONTHLY'|'QUARTERLY'|'YEARLY';
 @IsDateString() nextDueDate!:string; @IsOptional() @IsString() @MaxLength(500) notes?:string;
}

export class CashFlowClassificationDto {
 @IsOptional() @IsEnum(['OPERATING','INVESTING','FINANCING','NON_CASH','EXCLUDED']) classification?:'OPERATING'|'INVESTING'|'FINANCING'|'NON_CASH'|'EXCLUDED';
}
