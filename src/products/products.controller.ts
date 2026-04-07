// src/products/products.controller.ts
import {
  Controller, Get, Post, Patch, Delete, Body,
  Param, Query, UseGuards, ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation, ApiResponse, ApiBearerAuth,
  ApiQuery, ApiParam,
} from '@nestjs/swagger'; // ✅ YANGI
import { ProductsService } from './products.service';
import { InventoryService } from '../inventory/inventory.service';
import { CreateProductDto } from './dto/create-product.dto';
import { AddStockDto } from '../inventory/dto/add-stock.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@ApiTags('Products') // ✅ YANGI
@ApiBearerAuth('JWT-auth') // ✅ YANGI: Barcha endpointlar token talab qiladi
@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly inventoryService: InventoryService,
  ) {}

  @Post()
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Yangi mahsulot qo\'shish' }) // ✅ YANGI
  @ApiResponse({ status: 201, description: 'Mahsulot yaratildi' })
  @ApiResponse({ status: 400, description: 'Sotuv narxi tannarxdan katta bo\'lishi kerak' })
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Mahsulotlar ro\'yxati' }) // ✅ YANGI
  @ApiQuery({ name: 'search', required: false, example: 'olma' }) // ✅ YANGI: Query params Swagger da
  @ApiQuery({ name: 'category', required: false, example: 'meva' })
  @ApiQuery({ name: 'lowStock', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  findAll(
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('lowStock') lowStock?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.productsService.findAll({
      search, category,
      lowStock: lowStock === 'true',
      page: page ? +page : 1,
      limit: limit ? +limit : 20,
    });
  }

  @Get('low-stock')
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Kam qolgan mahsulotlar (threshold dan past)' }) // ✅ YANGI
  getLowStock() {
    return this.productsService.getLowStockProducts();
  }

  @Get('expiring')
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Muddati tugayotgan partiyalar' }) // ✅ YANGI
  @ApiQuery({ name: 'days', required: false, example: 7, description: 'Necha kundan keyin tugaydi' })
  getExpiring(@Query('days') days?: string) {
    return this.inventoryService.getExpiringBatches(days ? +days : 7);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta mahsulot ma\'lumoti' }) // ✅ YANGI
  @ApiParam({ name: 'id', description: 'Mahsulot UUID' }) // ✅ YANGI
  @ApiResponse({ status: 404, description: 'Mahsulot topilmadi' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Mahsulotni tahrirlash' }) // ✅ YANGI
  @ApiParam({ name: 'id', description: 'Mahsulot UUID' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: Partial<CreateProductDto>) {
    return this.productsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Mahsulotni o\'chirish (deactivate)' }) // ✅ YANGI
  @ApiParam({ name: 'id', description: 'Mahsulot UUID' })
  deactivate(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.deactivate(id);
  }

  @Post('stock/add')
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Omborga mahsulot kiritish (yangi partiya)' }) // ✅ YANGI
  @ApiResponse({ status: 201, description: 'Partiya qo\'shildi va stock yangilandi' })
  addStock(@Body() dto: AddStockDto) {
    return this.inventoryService.addStock(dto);
  }

  @Get(':id/batches')
  @ApiOperation({ summary: 'Mahsulot partiyalari ro\'yxati' }) // ✅ YANGI
  @ApiParam({ name: 'id', description: 'Mahsulot UUID' })
  getBatches(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.getBatchesByProduct(id);
  }
}