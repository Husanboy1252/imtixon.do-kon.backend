// src/products/product.entity.ts
import { UnitType } from 'src/common/enums/unit-type.enum';
import { StockBatch } from 'src/inventory/stock-batch.entity';
import { OrderItem } from 'src/sales/order-item.entity';
import { WriteOff } from 'src/write-offs/write-off.entity';
import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, OneToMany,
} from 'typeorm';
// import { UnitType } from '../common/enums/unit-type.enum';
// import { StockBatch } from '../inventory/stock-batch.entity';
// import { OrderItem } from '../sales/order-item.entity';
// import { WriteOff } from '../write-offs/write-off.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  category: string;

  @Column({ type: 'enum', enum: UnitType, default: UnitType.KG })
  unit: UnitType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  costPrice: number; // Tannarx (oxirgi)

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  salePrice: number; // Sotuv narxi

  @Column({ type: 'decimal', precision: 10, scale: 3, default: 0 })
  totalStock: number; // Umumiy qoldiq

  @Column({ type: 'decimal', precision: 10, scale: 3, default: 0 })
  lowStockThreshold: number; // Kam qoldiq chegarasi

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  barcode: string;

  @Column({ nullable: true })
  description: string;

  @OneToMany(() => StockBatch, (batch) => batch.product, { cascade: true })
  batches: StockBatch[];

  @OneToMany(() => OrderItem, (item) => item.product)
  orderItems: OrderItem[];

  @OneToMany(() => WriteOff, (writeOff) => writeOff.product)
  writeOffs: WriteOff[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}