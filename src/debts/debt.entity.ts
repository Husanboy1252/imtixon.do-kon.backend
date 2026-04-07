// src/debts/debt.entity.ts
import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, CreateDateColumn, UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Order } from '../sales/order.entity';
import { User } from '../users/user.entity';

export enum DebtStatus {
  OPEN = 'open',
  PARTIAL = 'partial',
  PAID = 'paid',
}

@Entity('debts')
export class Debt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Order, (order) => order.debts)
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column()
  orderId: string;

  @Column()
  customerName: string;

  @Column({ nullable: true })
  customerPhone: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalDebt: number; // Umumiy qarz

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  paidAmount: number; // To'langan

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  remainingDebt: number; // Qolgan qarz

  @Column({ type: 'enum', enum: DebtStatus, default: DebtStatus.OPEN })
  status: DebtStatus;

  @Column({ type: 'date', nullable: true })
  dueDate: Date; // To'lash muddati

  @Column({ nullable: true })
  notes: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'closedById' })
  closedBy: User;

  @Column({ nullable: true })
  closedById: string;

  @Column({ type: 'timestamp', nullable: true })
  closedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}