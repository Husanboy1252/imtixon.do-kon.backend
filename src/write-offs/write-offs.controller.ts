// src/write-offs/write-offs.controller.ts
import {
  Controller, Post, Get, Body, Query, UseGuards,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation, ApiResponse,
  ApiBearerAuth, ApiQuery,
} from '@nestjs/swagger'; // ✅ YANGI
import { WriteOffsService } from './write-offs.service';
import { CreateWriteOffDto } from './dto/create-write-off.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';
import { User } from '../users/user.entity';

@ApiTags('Write-offs — Spisaniye') // ✅ YANGI
@ApiBearerAuth('JWT-auth') // ✅ YANGI
@Controller('write-offs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class WriteOffsController {
  constructor(private readonly writeOffsService: WriteOffsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Mahsulotni hisobdan chiqarish (zarar)' }) // ✅ YANGI
  @ApiResponse({ status: 201, description: 'Spisaniye amalga oshirildi' })
  @ApiResponse({ status: 400, description: 'Omborda yetarli mahsulot yo\'q' })
  create(@Body() dto: CreateWriteOffDto, @CurrentUser() user: User) {
    return this.writeOffsService.createWriteOff(dto, user);
  }

  @Get()
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Spisaniyelar ro\'yxati' }) // ✅ YANGI
  @ApiQuery({ name: 'from', required: false, example: '2025-01-01' })
  @ApiQuery({ name: 'to', required: false, example: '2025-01-31' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  getAll(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.writeOffsService.getWriteOffs({
      from, to,
      page: page ? +page : 1,
      limit: limit ? +limit : 20,
    });
  }
}