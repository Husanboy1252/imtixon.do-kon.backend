// src/debts/debts.service.ts
import {
  Injectable, NotFoundException, BadRequestException, ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Debt, DebtStatus } from './debt.entity';
import { PayDebtDto } from './dto/pay-debt.dto';
import { User } from '../users/user.entity';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class DebtsService {
  constructor(
    @InjectRepository(Debt)
    private readonly debtRepo: Repository<Debt>,
  ) {}

  async getDebts(query: {
    status?: DebtStatus;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: Debt[]; total: number; totalDebt: number }> {
    const { status, search, page = 1, limit = 20 } = query;

    const qb = this.debtRepo
      .createQueryBuilder('debt')
      .leftJoinAndSelect('debt.order', 'order');

    if (status) qb.andWhere('debt.status = :status', { status });
    if (search) {
      qb.andWhere(
        '(debt.customerName ILIKE :search OR debt.customerPhone ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('debt.createdAt', 'DESC')
      .getManyAndCount();

    const totals = await this.debtRepo
      .createQueryBuilder('debt')
      .where('debt.status != :status', { status: DebtStatus.PAID })
      .select('SUM(debt.remainingDebt)', 'totalDebt')
      .getRawOne();

    return { data, total, totalDebt: Number(totals?.totalDebt ?? 0) };
  }

  async payDebt(id: string, dto: PayDebtDto, user: User): Promise<Debt> {
    if (user.role === Role.CASHIER) {
      throw new ForbiddenException('Kassir qarzni yopa olmaydi');
    }

    const debt = await this.debtRepo.findOne({ where: { id } });
    if (!debt) throw new NotFoundException('Qarz topilmadi');
    if (debt.status === DebtStatus.PAID) {
      throw new BadRequestException('Bu qarz allaqachon to\'langan');
    }

    const newPaid = Number(debt.paidAmount) + dto.amount;
    if (newPaid > Number(debt.totalDebt)) {
      throw new BadRequestException('To\'lov summasi qarz summasidan oshib ketdi');
    }

    debt.paidAmount = newPaid;
    debt.remainingDebt = Number(debt.totalDebt) - newPaid;

    if (debt.remainingDebt <= 0) {
      debt.status = DebtStatus.PAID;
      debt.closedById = user.id;
      debt.closedAt = new Date();
    } else {
      debt.status = DebtStatus.PARTIAL;
    }

    if (dto.notes) debt.notes = dto.notes;
    return this.debtRepo.save(debt);
  }
}