// src/debts/debts.controller.ts
import {
  Controller, Get, Patch, Param, Body, Query, UseGuards, ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation, ApiResponse,
  ApiBearerAuth, ApiQuery,
} from '@nestjs/swagger'; // ✅ YANGI
import { DebtsService } from './debts.service';
import { PayDebtDto } from './dto/pay-debt.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';
import { User } from '../users/user.entity';
import { DebtStatus } from './debt.entity';

@ApiTags('Debts — Qarzlar') // ✅ YANGI
@ApiBearerAuth('JWT-auth') // ✅ YANGI
@Controller('debts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DebtsController {
  constructor(private readonly debtsService: DebtsService) {}

  @Get()
  @ApiOperation({ summary: 'Qarzdorlar ro\'yxati' }) // ✅ YANGI
  @ApiQuery({ name: 'status', required: false, enum: DebtStatus })
  @ApiQuery({ name: 'search', required: false, example: 'Alisher' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  getDebts(
    @Query('status') status?: DebtStatus,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.debtsService.getDebts({
      status, search,
      page: page ? +page : 1,
      limit: limit ? +limit : 20,
    });
  }

  @Patch(':id/pay')
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Qarzni to\'lash yoki qisman to\'lash' }) // ✅ YANGI
  @ApiResponse({ status: 200, description: 'To\'lov qabul qilindi' })
  @ApiResponse({ status: 400, description: 'Summa qarz miqdoridan oshib ketdi' })
  @ApiResponse({ status: 403, description: 'Kassir qarzni yopa olmaydi' })
  payDebt(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PayDebtDto,
    @CurrentUser() user: User,
  ) {
    return this.debtsService.payDebt(id, dto, user);
  }
}