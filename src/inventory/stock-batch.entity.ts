// src/inventory/stock-batch.entity.ts
import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, CreateDateColumn, JoinColumn,
} from 'typeorm';
import { Product } from '../products/product.entity';

@Entity('stock_batches')
export class StockBatch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Product, (product) => product.batches, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column()
  productId: string;

  @Column({ type: 'decimal', precision: 10, scale: 3 })
  quantity: number; // Kirim miqdori

  @Column({ type: 'decimal', precision: 10, scale: 3 })
  remainingQuantity: number; // Qolgan miqdor

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  costPrice: number; // Bu partiya tannarxi

  @Column({ type: 'date', nullable: true })
  expiryDate: Date; // Yaroqlilik muddati

  @Column({ nullable: true })
  supplierName: string; // Yetkazib beruvchi

  @Column({ nullable: true })
  batchNumber: string; // Partiya raqami

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;
}