// src/sales/sales.service.ts
import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { Product } from '../products/product.entity';
import { Debt, DebtStatus } from '../debts/debt.entity';
import { StockBatch } from '../inventory/stock-batch.entity';
import { InventoryService } from '../inventory/inventory.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { PaymentType } from '../common/enums/payment-type.enum';
import { User } from '../users/user.entity';

@Injectable()
export class SalesService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    private readonly inventoryService: InventoryService,
    private readonly dataSource: DataSource,
  ) {}

  private generateOrderNumber(): string {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 9000) + 1000;
    return `ORD-${dateStr}-${random}`;
  }

  async createOrder(dto: CreateOrderDto, cashier: User): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      let totalAmount = 0;
      let totalCost = 0;
      const orderItems: Partial<OrderItem>[] = [];

      for (const itemDto of dto.items) {
        const product = await manager.findOne(Product, {
          where: { id: itemDto.productId, isActive: true },
        });
        if (!product) {
          throw new NotFoundException(`Mahsulot topilmadi: ${itemDto.productId}`);
        }

        if (Number(product.totalStock) < itemDto.quantity) {
          throw new BadRequestException(
            `"${product.name}" mahsuloti omborda yetarli emas. Qoldig'i: ${product.totalStock}`,
          );
        }

        const salePrice = itemDto.customPrice ?? Number(product.salePrice);
        const itemTotal = salePrice * itemDto.quantity;

        const { totalCost: itemCost } =
          await this.inventoryService.deductFromBatches(
            product.id,
            itemDto.quantity,
            manager,
          );

        totalAmount += itemTotal;
        totalCost += itemCost;

        product.totalStock = Number(product.totalStock) - itemDto.quantity;
        await manager.save(Product, product);

        orderItems.push({
          productId: product.id,
          productName: product.name,
          quantity: itemDto.quantity,
          salePrice,
          costPrice: itemCost / itemDto.quantity,
          totalPrice: itemTotal,
          itemProfit: itemTotal - itemCost,
        });
      }

      const profit = totalAmount - totalCost;

      let paidAmount = totalAmount;
      let debtAmount = 0;

      if (dto.paymentType === PaymentType.DEBT) {
        paidAmount = dto.paidAmount ?? 0;
        debtAmount = totalAmount - paidAmount;
      }

      const order = manager.create(Order, {
        orderNumber: this.generateOrderNumber(),
        cashierId: cashier.id,
        paymentType: dto.paymentType,
        totalAmount,
        totalCost,
        profit,
        paidAmount,
        debtAmount,
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        notes: dto.notes,
      });
      const savedOrder = await manager.save(Order, order);

      for (const item of orderItems) {
        const orderItem = manager.create(OrderItem, {
          ...item,
          orderId: savedOrder.id,
        });
        await manager.save(OrderItem, orderItem);
      }

      if (dto.paymentType === PaymentType.DEBT && debtAmount > 0) {
        if (!dto.customerName || !dto.customerPhone) {
          throw new BadRequestException(
            'Qarz uchun mijoz ismi va telefon raqami kiritilishi shart',
          );
        }
        const debt = manager.create(Debt, {
          orderId: savedOrder.id,
          customerName: dto.customerName,
          customerPhone: dto.customerPhone,
          totalDebt: debtAmount,
          paidAmount: 0,
          remainingDebt: debtAmount,
          status: DebtStatus.OPEN,
        });
        await manager.save(Debt, debt);
      }

      // null bo'lishi mumkin emas, lekin TypeScript uchun tekshiramiz
      const result = await manager.findOne(Order, {
        where: { id: savedOrder.id },
        relations: ['items', 'cashier', 'debts'],
      });

      if (!result) {
        throw new NotFoundException('Sotuv saqlanishida xatolik yuz berdi');
      }

      return result;
    });
  }

  async getOrders(query: {
    from?: string;
    to?: string;
    cashierId?: string;
    paymentType?: PaymentType;
    page?: number;
    limit?: number;
  }): Promise<{ data: Order[]; total: number; totalRevenue: number; totalProfit: number }> {
    const { from, to, cashierId, paymentType, page = 1, limit = 20 } = query;

    const qb = this.orderRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.cashier', 'cashier')
      .leftJoinAndSelect('order.items', 'items');

    if (from && to) {
      qb.andWhere('order.createdAt BETWEEN :from AND :to', {
        from: new Date(from),
        to: new Date(to + 'T23:59:59'),
      });
    }
    if (cashierId) qb.andWhere('order.cashierId = :cashierId', { cashierId });
    if (paymentType) qb.andWhere('order.paymentType = :paymentType', { paymentType });

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('order.createdAt', 'DESC')
      .getManyAndCount();

    // Stats uchun alohida query
    const statsQb = this.orderRepo.createQueryBuilder('order');
    if (from && to) {
      statsQb.where('order.createdAt BETWEEN :from AND :to', {
        from: new Date(from),
        to: new Date(to + 'T23:59:59'),
      });
    }
    const stats = await statsQb
      .select('SUM(order.totalAmount)', 'totalRevenue')
      .addSelect('SUM(order.profit)', 'totalProfit')
      .getRawOne();

    return {
      data,
      total,
      totalRevenue: Number(stats?.totalRevenue ?? 0),
      totalProfit: Number(stats?.totalProfit ?? 0),
    };
  }

  async getOrderById(id: string): Promise<Order> {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: ['items', 'items.product', 'cashier', 'debts'],
    });
    if (!order) throw new NotFoundException('Sotuv topilmadi');
    return order;
  }
}