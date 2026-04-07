// src/admin/admin.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { Order } from '../sales/order.entity';
import { Expense } from '../expenses/expense.entity';
import { WriteOff } from '../write-offs/write-off.entity';
import { Debt } from '../debts/debt.entity';
import { Product } from '../products/product.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, Expense, WriteOff, Debt, Product]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}