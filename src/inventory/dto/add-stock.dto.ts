// src/inventory/dto/add-stock.dto.ts
import {
  IsString, IsNumber, IsPositive,
  IsOptional, IsDateString, IsUUID,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AddStockDto {
  @IsUUID()
  productId: string;

  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  quantity: number;

  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  costPrice: number;

  @IsDateString()
  @IsOptional()
  expiryDate?: string;

  @IsString()
  @IsOptional()
  supplierName?: string;

  @IsString()
  @IsOptional()
  batchNumber?: string;
}