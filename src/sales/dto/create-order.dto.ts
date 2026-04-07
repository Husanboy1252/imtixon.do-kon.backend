// src/sales/dto/create-order.dto.ts
import {
  IsEnum, IsString, IsOptional, IsArray,
  ValidateNested, IsUUID, IsNumber, IsPositive, Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaymentType } from '../../common/enums/payment-type.enum';

export class OrderItemDto {
  @IsUUID()
  productId: string;

  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  quantity: number;

  @IsNumber()
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  customPrice?: number; // Chegirma uchun
}

export class CreateOrderDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @IsEnum(PaymentType)
  paymentType: PaymentType;

  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  paidAmount?: number; // Qisman to'lov uchun

  @IsString()
  @IsOptional()
  customerName?: string;

  @IsString()
  @IsOptional()
  customerPhone?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}