// src/write-offs/write-offs.service.ts
import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { WriteOff } from './write-off.entity';
import { Product } from '../products/product.entity';
import { StockBatch } from '../inventory/stock-batch.entity';
import { CreateWriteOffDto } from './dto/create-write-off.dto';
import { User } from '../users/user.entity';

@Injectable()
export class WriteOffsService {
  constructor(
    @InjectRepository(WriteOff)
    private readonly writeOffRepo: Repository<WriteOff>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(StockBatch)
    private readonly batchRepo: Repository<StockBatch>,
    private readonly dataSource: DataSource,
  ) {}

  async createWriteOff(dto: CreateWriteOffDto, approvedBy: User): Promise<WriteOff> {
    return this.dataSource.transaction(async (manager) => {
      const product = await manager.findOne(Product, {
        where: { id: dto.productId, isActive: true },
      });
      if (!product) throw new NotFoundException('Mahsulot topilmadi');

      if (Number(product.totalStock) < dto.quantity) {
        throw new BadRequestException(
          `Omborda yetarli mahsulot yo'q. Qoldig'i: ${product.totalStock}`,
        );
      }

      let costPrice = Number(product.costPrice);
      let batchId = dto.batchId;

      if (batchId) {
        const batch = await manager.findOne(StockBatch, { where: { id: batchId } });
        if (!batch) throw new NotFoundException('Partiya topilmadi');
        if (Number(batch.remainingQuantity) < dto.quantity) {
          throw new BadRequestException('Partiyada yetarli mahsulot yo\'q');
        }
        costPrice = Number(batch.costPrice);
        batch.remainingQuantity = Number(batch.remainingQuantity) - dto.quantity;
        if (batch.remainingQuantity === 0) batch.isActive = false;
        await manager.save(StockBatch, batch);
      }

      const totalLoss = costPrice * dto.quantity;

      // ✅ Mahsulot qoldig'ini kamaytiramiz
      product.totalStock = Number(product.totalStock) - dto.quantity;
      await manager.save(Product, product);

      const writeOff = manager.create(WriteOff, {
        productId: dto.productId,
        batchId,
        quantity: dto.quantity,
        costPrice,
        totalLoss,
        reason: dto.reason,
        approvedById: approvedBy.id,
      });

      return manager.save(WriteOff, writeOff);
    });
  }

  async getWriteOffs(query: {
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: WriteOff[]; total: number; totalLoss: number }> {
    const { from, to, page = 1, limit = 20 } = query;

    // ✅ Asosiy query — ro'yxat olish
    const qb = this.writeOffRepo
      .createQueryBuilder('wo')
      .leftJoinAndSelect('wo.product', 'product')
      .leftJoinAndSelect('wo.approvedBy', 'approvedBy');

    if (from && to) {
      qb.andWhere('wo.createdAt BETWEEN :from AND :to', {
        from: new Date(from),
        to: new Date(to + 'T23:59:59'),
      });
    }

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('wo.createdAt', 'DESC')
      .getManyAndCount();

    // ✅ FIX: stats uchun alohida query — orderBy va joins yo'q
    const stats = await this.writeOffRepo
      .createQueryBuilder('wo')
      .select('SUM(wo.totalLoss)', 'totalLoss')
      .getRawOne();

    return {
      data,
      total,
      totalLoss: Number(stats?.totalLoss ?? 0),
    };
  }
}