// src/write-offs/write-offs.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WriteOffsController } from './write-offs.controller';
import { WriteOffsService } from './write-offs.service';
import { WriteOff } from './write-off.entity';
import { Product } from '../products/product.entity';
import { StockBatch } from '../inventory/stock-batch.entity';

@Module({
  imports: [TypeOrmModule.forFeature([WriteOff, Product, StockBatch])],
  controllers: [WriteOffsController],
  providers: [WriteOffsService],
  exports: [WriteOffsService],
})
export class WriteOffsModule {}