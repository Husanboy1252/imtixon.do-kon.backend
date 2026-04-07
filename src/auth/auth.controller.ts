// src/auth/auth.controller.ts
import {
  Controller, Post, Body, Get,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation, ApiResponse,
  ApiBearerAuth, ApiBody,
} from '@nestjs/swagger'; // ✅ YANGI
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';
import { User } from '../users/user.entity';

@ApiTags('Auth') // ✅ YANGI: Swagger da "Auth" guruhi ostida ko'rinadi
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth') // ✅ YANGI: Bu endpoint token talab qiladi
  @ApiOperation({ summary: 'Yangi foydalanuvchi yaratish (faqat Admin)' }) // ✅ YANGI
  @ApiResponse({ status: 201, description: 'Foydalanuvchi yaratildi' }) // ✅ YANGI
  @ApiResponse({ status: 409, description: 'Username allaqachon mavjud' }) // ✅ YANGI
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tizimga kirish va JWT token olish' }) // ✅ YANGI
  @ApiResponse({
    status: 200,
    description: 'Muvaffaqiyatli kirish',
    schema: {
      example: {
        accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        user: { id: 'uuid', username: 'admin', role: 'admin' },
      },
    },
  }) // ✅ YANGI: Response namunasi
  @ApiResponse({ status: 401, description: 'Username yoki parol noto\'g\'ri' }) // ✅ YANGI
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth') // ✅ YANGI
  @ApiOperation({ summary: 'O\'z profilini ko\'rish' }) // ✅ YANGI
  @ApiResponse({ status: 200, description: 'Profil ma\'lumotlari' }) // ✅ YANGI
  getProfile(@CurrentUser() user: User) {
    return this.authService.getProfile(user.id);
  }
}