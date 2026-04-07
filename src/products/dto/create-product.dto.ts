// src/products/dto/create-product.dto.ts
import {
  IsString, IsEnum, IsNumber, IsOptional,
  IsPositive, Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { UnitType } from '../../common/enums/unit-type.enum';

export class CreateProductDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsEnum(UnitType)
  unit: UnitType;

  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  costPrice: number;

  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  salePrice: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  lowStockThreshold?: number;

  @IsString()
  @IsOptional()
  barcode?: string;

  @IsString()
  @IsOptional()
  description?: string;
}