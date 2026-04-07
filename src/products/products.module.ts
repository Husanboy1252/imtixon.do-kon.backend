// src/products/products.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { InventoryService } from '../inventory/inventory.service';
import { Product } from './product.entity';
import { StockBatch } from '../inventory/stock-batch.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Product, StockBatch])],
  controllers: [ProductsController],
  providers: [ProductsService, InventoryService],
  exports: [ProductsService, InventoryService],
})
export class ProductsModule {}