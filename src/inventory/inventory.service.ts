// src/inventory/inventory.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { StockBatch } from './stock-batch.entity';
import { Product } from '../products/product.entity';
import { AddStockDto } from './dto/add-stock.dto';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(StockBatch)
    private readonly batchRepo: Repository<StockBatch>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    private readonly dataSource: DataSource,
  ) {}

  async addStock(dto: AddStockDto): Promise<StockBatch> {
    const product = await this.productRepo.findOne({
      where: { id: dto.productId, isActive: true },
    });
    if (!product) throw new NotFoundException('Mahsulot topilmadi');

    return this.dataSource.transaction(async (manager) => {
      // expiryDate ni oldin aniqlaymiz — null emas, undefined
      const expiryDate: Date | undefined = dto.expiryDate
        ? new Date(dto.expiryDate)
        : undefined;

      const batchData: Partial<StockBatch> = {
        productId: dto.productId,
        quantity: Number(dto.quantity),
        remainingQuantity: Number(dto.quantity),
        costPrice: Number(dto.costPrice),
        supplierName: dto.supplierName,
        batchNumber: dto.batchNumber ?? `BATCH-${Date.now()}`,
        isActive: true,
      };

      // expiryDate faqat mavjud bo'lsa qo'shamiz
      if (expiryDate) {
        batchData.expiryDate = expiryDate;
      }

      const batch = manager.create(StockBatch, batchData);
      await manager.save(StockBatch, batch);

      product.totalStock = Number(product.totalStock) + Number(dto.quantity);
      product.costPrice = Number(dto.costPrice);
      await manager.save(Product, product);

      return batch;
    });
  }

  async getBatchesByProduct(productId: string): Promise<StockBatch[]> {
    return this.batchRepo.find({
      where: { productId, isActive: true },
      order: { expiryDate: 'ASC', createdAt: 'ASC' },
    });
  }

  async getExpiringBatches(daysAhead = 7): Promise<StockBatch[]> {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);

    return this.batchRepo
      .createQueryBuilder('batch')
      .leftJoinAndSelect('batch.product', 'product')
      .where('batch.isActive = true')
      .andWhere('batch.remainingQuantity > 0')
      .andWhere('batch.expiryDate IS NOT NULL')
      .andWhere('batch.expiryDate <= :futureDate', { futureDate })
      .orderBy('batch.expiryDate', 'ASC')
      .getMany();
  }

  async deductFromBatches(
    productId: string,
    quantity: number,
    manager: any,
  ): Promise<{ totalCost: number }> {
    const batches: StockBatch[] = await manager.find(StockBatch, {
      where: { productId, isActive: true },
      order: { expiryDate: 'ASC', createdAt: 'ASC' },
    });

    const activeB = batches.filter((b) => Number(b.remainingQuantity) > 0);
    const totalAvailable = activeB.reduce(
      (sum, b) => sum + Number(b.remainingQuantity),
      0,
    );

    if (totalAvailable < quantity) {
      throw new BadRequestException(
        `Omborda yetarli mahsulot yo'q. Mavjud: ${totalAvailable}`,
      );
    }

    let remaining = quantity;
    let totalCost = 0;

    for (const batch of activeB) {
      if (remaining <= 0) break;
      const deduct = Math.min(Number(batch.remainingQuantity), remaining);
      totalCost += deduct * Number(batch.costPrice);
      batch.remainingQuantity = Number(batch.remainingQuantity) - deduct;
      if (Number(batch.remainingQuantity) === 0) batch.isActive = false;
      await manager.save(StockBatch, batch);
      remaining -= deduct;
    }

    return { totalCost };
  }
}