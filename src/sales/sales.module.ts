// src/sales/sales.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SalesController } from './sales.controller';
import { SalesService } from './sales.service';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { Product } from '../products/product.entity';
import { Debt } from '../debts/debt.entity';
import { StockBatch } from '../inventory/stock-batch.entity';
import { InventoryService } from '../inventory/inventory.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, Product, Debt, StockBatch]),
  ],
  controllers: [SalesController],
  providers: [SalesService, InventoryService],
  exports: [SalesService],
})
export class SalesModule {}