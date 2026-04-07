// src/write-offs/write-off.entity.ts
import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, CreateDateColumn, JoinColumn,
} from 'typeorm';
import { Product } from '../products/product.entity';
import { User } from '../users/user.entity';
import { StockBatch } from '../inventory/stock-batch.entity';

@Entity('write_offs')
export class WriteOff {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Product, (product) => product.writeOffs)
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column()
  productId: string;

  @ManyToOne(() => StockBatch, { nullable: true })
  @JoinColumn({ name: 'batchId' })
  batch: StockBatch;

  @Column({ nullable: true })
  batchId: string;

  @Column({ type: 'decimal', precision: 10, scale: 3 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  costPrice: number; // Zarar narxi (tannarx bo'yicha)

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalLoss: number; // Umumiy zarar

  @Column()
  reason: string; // Sabab (chirigan, muddati o'tgan, shikastlangan)

  @ManyToOne(() => User)
  @JoinColumn({ name: 'approvedById' })
  approvedBy: User;

  @Column()
  approvedById: string;

  @CreateDateColumn()
  createdAt: Date;
}