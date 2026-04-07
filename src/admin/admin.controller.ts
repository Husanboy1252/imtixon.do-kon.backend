// src/admin/admin.controller.ts
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags, ApiOperation, ApiResponse,
  ApiBearerAuth, ApiQuery,
} from '@nestjs/swagger'; // ✅ YANGI
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Admin — Dashboard') // ✅ YANGI
@ApiBearerAuth('JWT-auth') // ✅ YANGI
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.MANAGER)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ // ✅ YANGI
    summary: 'Admin dashboard — oylik moliyaviy hisobot',
    description: 'Aylanma, sof foyda, qarzlar, kam qolgan mahsulotlar',
  })
  @ApiQuery({ name: 'year', required: false, example: 2025 })
  @ApiQuery({ name: 'month', required: false, example: 1 })
  @ApiResponse({
    status: 200,
    description: 'Dashboard ma\'lumotlari',
    schema: {
      example: {
        period: { year: 2025, month: 1 },
        financial: {
          totalRevenue: 15000000,
          grossProfit: 3000000,
          totalExpenses: 500000,
          totalWriteOffLoss: 100000,
          netProfit: 2400000,
          profitMargin: '16.00%',
        },
        debts: { totalRemainingDebt: 800000 },
        alerts: { lowStockCount: 3 },
      },
    },
  })
  getDashboard(@Query('year') year?: string, @Query('month') month?: string) {
    const now = new Date();
    return this.adminService.getDashboard(
      year ? +year : now.getFullYear(),
      month ? +month : now.getMonth() + 1,
    );
  }

  @Get('top-products')
  @ApiOperation({ summary: 'Eng ko\'p sotilgan mahsulotlar reytingi' }) // ✅ YANGI
  @ApiQuery({ name: 'from', required: false, example: '2025-01-01' })
  @ApiQuery({ name: 'to', required: false, example: '2025-01-31' })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  getTopProducts(
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('limit') limit?: string,
  ) {
    const now = new Date();
    const defaultFrom = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    const defaultTo = now.toISOString().slice(0, 10);
    return this.adminService.getTopProducts(
      from ?? defaultFrom,
      to ?? defaultTo,
      limit ? +limit : 10,
    );
  }
}