// src/products/products.service.ts
import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async create(dto: CreateProductDto): Promise<Product> {
    if (dto.costPrice >= dto.salePrice) {
      throw new BadRequestException(
        'Sotuv narxi tannarxdan katta bo\'lishi kerak',
      );
    }
    const product = this.productRepo.create(dto);
    return this.productRepo.save(product);
  }

  async findAll(query: {
    search?: string;
    category?: string;
    lowStock?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: Product[]; total: number }> {
    const { search, category, lowStock, page = 1, limit = 20 } = query;

    const qb = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.batches', 'batch', 'batch.isActive = true')
      .where('product.isActive = true');

    if (search) {
      qb.andWhere(
        '(product.name ILIKE :search OR product.barcode = :barcode)',
        { search: `%${search}%`, barcode: search },
      );
    }
    if (category) {
      qb.andWhere('product.category = :category', { category });
    }
    if (lowStock) {
      qb.andWhere('product.totalStock <= product.lowStockThreshold');
    }

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('product.name', 'ASC')
      .getManyAndCount();

    return { data, total };
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productRepo.findOne({
      where: { id, isActive: true },
      relations: ['batches'],
    });
    if (!product) throw new NotFoundException('Mahsulot topilmadi');
    return product;
  }

  async update(id: string, dto: Partial<CreateProductDto>): Promise<Product> {
    const product = await this.findOne(id);
    Object.assign(product, dto);
    return this.productRepo.save(product);
  }

  async deactivate(id: string): Promise<{ message: string }> {
    const product = await this.findOne(id);
    product.isActive = false;
    await this.productRepo.save(product);
    return { message: 'Mahsulot o\'chirildi' };
  }

  async getLowStockProducts(): Promise<Product[]> {
    return this.productRepo
      .createQueryBuilder('product')
      .where('product.isActive = true')
      .andWhere('product.totalStock <= product.lowStockThreshold')
      .orderBy('product.totalStock', 'ASC')
      .getMany();
  }
}