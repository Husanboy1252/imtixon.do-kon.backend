// src/write-offs/dto/create-write-off.dto.ts
import {
  IsUUID, IsNumber, IsPositive, IsString, IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateWriteOffDto {
  @IsUUID()
  productId: string;

  @IsUUID()
  @IsOptional()
  batchId?: string;

  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  quantity: number;

  @IsString()
  reason: string;
}