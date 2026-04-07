// src/admin/admin.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../sales/order.entity';
import { Expense } from '../expenses/expense.entity';
import { WriteOff } from '../write-offs/write-off.entity';
import { Debt } from '../debts/debt.entity';
import { Product } from '../products/product.entity';
import { DebtStatus } from '../debts/debt.entity';
import { PaymentType } from '../common/enums/payment-type.enum';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Expense)
    private readonly expenseRepo: Repository<Expense>,
    @InjectRepository(WriteOff)
    private readonly writeOffRepo: Repository<WriteOff>,
    @InjectRepository(Debt)
    private readonly debtRepo: Repository<Debt>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async getDashboard(year: number, month: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const [
      salesStats,
      expensesTotal,
      writeOffTotal,
      debtStats,
      lowStockProducts,
      dailySales,
      paymentBreakdown,
    ] = await Promise.all([
      this.getSalesStats(startDate, endDate),
      this.getExpensesTotal(startDate, endDate),
      this.getWriteOffTotal(startDate, endDate),
      this.getDebtStats(),
      this.productRepo
        .createQueryBuilder('p')
        .where('p.isActive = true AND p.totalStock <= p.lowStockThreshold')
        .orderBy('p.totalStock', 'ASC')
        .limit(10)
        .getMany(),
      this.getDailySales(startDate, endDate),
      this.getPaymentBreakdown(startDate, endDate),
    ]);

    const grossProfit = salesStats.totalProfit;
    const netProfit = grossProfit - expensesTotal - writeOffTotal;

    return {
      period: { year, month, startDate, endDate },
      financial: {
        totalRevenue: salesStats.totalRevenue,
        totalCost: salesStats.totalCost,
        grossProfit,
        totalExpenses: expensesTotal,
        totalWriteOffLoss: writeOffTotal,
        netProfit,
        profitMargin: salesStats.totalRevenue > 0
          ? ((netProfit / salesStats.totalRevenue) * 100).toFixed(2) + '%'
          : '0%',
      },
      sales: {
        totalOrders: salesStats.totalOrders,
        averageOrderValue: salesStats.totalOrders > 0
          ? (salesStats.totalRevenue / salesStats.totalOrders).toFixed(2)
          : 0,
        dailySales,
        paymentBreakdown,
      },
      debts: debtStats,
      alerts: {
        lowStockProducts,
        lowStockCount: lowStockProducts.length,
      },
    };
  }

  private async getSalesStats(from: Date, to: Date) {
    const result = await this.orderRepo
      .createQueryBuilder('order')
      .where('order.createdAt BETWEEN :from AND :to', { from, to })
      .select([
        'COUNT(order.id) as totalOrders',
        'SUM(order.totalAmount) as totalRevenue',
        'SUM(order.totalCost) as totalCost',
        'SUM(order.profit) as totalProfit',
      ])
      .getRawOne();

    return {
      totalOrders: Number(result?.totalorders ?? 0),
      totalRevenue: Number(result?.totalrevenue ?? 0),
      totalCost: Number(result?.totalcost ?? 0),
      totalProfit: Number(result?.totalprofit ?? 0),
    };
  }

  private async getExpensesTotal(from: Date, to: Date): Promise<number> {
    const result = await this.expenseRepo
      .createQueryBuilder('expense')
      .where('expense.expenseDate BETWEEN :from AND :to', { from, to })
      .select('SUM(expense.amount)', 'total')
      .getRawOne();
    return Number(result?.total ?? 0);
  }

  private async getWriteOffTotal(from: Date, to: Date): Promise<number> {
    const result = await this.writeOffRepo
      .createQueryBuilder('wo')
      .where('wo.createdAt BETWEEN :from AND :to', { from, to })
      .select('SUM(wo.totalLoss)', 'total')
      .getRawOne();
    return Number(result?.total ?? 0);
  }

  private async getDebtStats() {
    const result = await this.debtRepo
      .createQueryBuilder('debt')
      .select([
        'COUNT(debt.id) as totalDebts',
        'COUNT(CASE WHEN debt.status = \'open\' THEN 1 END) as openDebts',
        'SUM(CASE WHEN debt.status != \'paid\' THEN debt.remainingDebt ELSE 0 END) as totalRemaining',
      ])
      .getRawOne();
    return {
      totalDebts: Number(result?.totaldebts ?? 0),
      openDebts: Number(result?.opendebts ?? 0),
      totalRemainingDebt: Number(result?.totalremaining ?? 0),
    };
  }

  private async getDailySales(from: Date, to: Date) {
    return this.orderRepo
      .createQueryBuilder('order')
      .where('order.createdAt BETWEEN :from AND :to', { from, to })
      .select([
        'DATE(order.createdAt) as date',
        'COUNT(order.id) as orders',
        'SUM(order.totalAmount) as revenue',
        'SUM(order.profit) as profit',
      ])
      .groupBy('DATE(order.createdAt)')
      .orderBy('date', 'ASC')
      .getRawMany();
  }

  private async getPaymentBreakdown(from: Date, to: Date) {
    return this.orderRepo
      .createQueryBuilder('order')
      .where('order.createdAt BETWEEN :from AND :to', { from, to })
      .select([
        'order.paymentType as paymentType',
        'COUNT(order.id) as count',
        'SUM(order.totalAmount) as total',
      ])
      .groupBy('order.paymentType')
      .getRawMany();
  }

  async getTopProducts(from: string, to: string, limit = 10) {
    return this.orderRepo.manager
      .createQueryBuilder()
      .select([
        'oi.productId as productId',
        'oi.productName as productName',
        'SUM(oi.quantity) as totalQuantity',
        'SUM(oi.totalPrice) as totalRevenue',
        'SUM(oi.itemProfit) as totalProfit',
      ])
      .from('order_items', 'oi')
      .innerJoin('orders', 'o', 'o.id = oi.orderId')
      .where('o.createdAt BETWEEN :from AND :to', {
        from: new Date(from),
        to: new Date(to + 'T23:59:59'),
      })
      .groupBy('oi.productId, oi.productName')
      .orderBy('totalRevenue', 'DESC')
      .limit(limit)
      .getRawMany();
  }
}