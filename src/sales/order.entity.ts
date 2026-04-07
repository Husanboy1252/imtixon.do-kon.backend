// src/sales/order.entity.ts
import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, OneToMany, CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
// import { OrderItem } from './order-item.entity';
// import { Debt } from '../debts/debt.entity';
import { PaymentType } from '../common/enums/payment-type.enum';
import { OrderItem } from './order-item.entity';
import { Debt } from 'src/debts/debt.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  orderNumber: string; // Chek raqami

  @ManyToOne(() => User, (user) => user.orders)
  @JoinColumn({ name: 'cashierId' })
  cashier: User;

  @Column()
  cashierId: string;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items: OrderItem[];

  @OneToMany(() => Debt, (debt) => debt.order)
  debts: Debt[];

  @Column({ type: 'enum', enum: PaymentType })
  paymentType: PaymentType;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalAmount: number; // Jami summa

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalCost: number; // Jami tannarx

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  profit: number; // Foyda

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  paidAmount: number; // To'langan summa

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  debtAmount: number; // Qarz summa

  @Column({ nullable: true })
  customerName: string;

  @Column({ nullable: true })
  customerPhone: string;

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;
}