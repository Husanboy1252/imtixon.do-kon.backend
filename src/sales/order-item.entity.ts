// src/sales/order-item.entity.ts
import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn, CreateDateColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { Product } from '../products/product.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column()
  orderId: string;

  @ManyToOne(() => Product, (product) => product.orderItems)
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column()
  productId: string;

  @Column()
  productName: string; // Snapshot

  @Column({ type: 'decimal', precision: 10, scale: 3 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  salePrice: number; // Sotuv narxi (snapshot)

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  costPrice: number; // Tannarx (snapshot)

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalPrice: number; // quantity * salePrice

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  itemProfit: number; // (salePrice - costPrice) * quantity

  @CreateDateColumn()
  createdAt: Date;
}