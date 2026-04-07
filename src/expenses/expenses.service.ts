// src/expenses/expenses.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './expense.entity';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { User } from '../users/user.entity';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private readonly expenseRepo: Repository<Expense>,
  ) {}

  async create(dto: CreateExpenseDto, user: User): Promise<Expense> {
    const expense = this.expenseRepo.create({
      ...dto,
      expenseDate: new Date(dto.expenseDate),
      createdById: user.id,
    });
    return this.expenseRepo.save(expense);
  }

  async findAll(query: { from?: string; to?: string; category?: string }) {
    const { from, to, category } = query;
    const qb = this.expenseRepo
      .createQueryBuilder('expense')
      .leftJoinAndSelect('expense.createdBy', 'createdBy');

    if (from && to) {
      qb.andWhere('expense.expenseDate BETWEEN :from AND :to', {
        from: new Date(from),
        to: new Date(to),
      });
    }
    if (category) qb.andWhere('expense.category = :category', { category });

    const expenses = await qb.orderBy('expense.expenseDate', 'DESC').getMany();
    const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
    return { data: expenses, total };
  }
}