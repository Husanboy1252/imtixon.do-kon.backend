// src/auth/dto/login.dto.ts
import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger'; // ✅ YANGI

export class LoginDto {
  @ApiProperty({ example: 'admin', description: 'Foydalanuvchi nomi' }) // ✅ YANGI
  @IsString()
  username: string;

  @ApiProperty({ example: 'admin123', description: 'Parol (min 6 belgi)' }) // ✅ YANGI
  @IsString()
  password: string;
}