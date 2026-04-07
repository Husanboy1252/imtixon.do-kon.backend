// src/expenses/dto/create-expense.dto.ts
import {
  IsString, IsNumber, IsPositive,
  IsDateString, IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateExpenseDto {
  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  amount: number;

  @IsDateString()
  expenseDate: string;

  @IsString()
  @IsOptional()
  description?: string;
}