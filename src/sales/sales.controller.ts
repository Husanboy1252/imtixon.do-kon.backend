// src/sales/sales.controller.ts
import {
  Controller, Post, Get, Body, Param,
  Query, UseGuards, ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation, ApiResponse,
  ApiBearerAuth, ApiQuery,
} from '@nestjs/swagger'; // ✅ YANGI
import { SalesService } from './sales.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.entity';
import { PaymentType } from '../common/enums/payment-type.enum';

@ApiTags('Sales — Kassa') // ✅ YANGI
@ApiBearerAuth('JWT-auth') // ✅ YANGI
@Controller('sales')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @ApiOperation({ summary: 'Yangi sotuv (chek) yaratish' }) // ✅ YANGI
  @ApiResponse({ status: 201, description: 'Sotuv muvaffaqiyatli yaratildi' })
  @ApiResponse({ status: 400, description: 'Omborda yetarli mahsulot yo\'q' })
  createOrder(@Body() dto: CreateOrderDto, @CurrentUser() user: User) {
    return this.salesService.createOrder(dto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Sotuvlar tarixi' }) // ✅ YANGI
  @ApiQuery({ name: 'from', required: false, example: '2025-01-01' })
  @ApiQuery({ name: 'to', required: false, example: '2025-01-31' })
  @ApiQuery({ name: 'cashierId', required: false })
  @ApiQuery({ name: 'paymentType', required: false, enum: PaymentType })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  getOrders(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('cashierId') cashierId?: string,
    @Query('paymentType') paymentType?: PaymentType,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.salesService.getOrders({
      from, to, cashierId, paymentType,
      page: page ? +page : 1,
      limit: limit ? +limit : 20,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta sotuv tafsilotlari' }) // ✅ YANGI
  getOrder(@Param('id', ParseUUIDPipe) id: string) {
    return this.salesService.getOrderById(id);
  }
}