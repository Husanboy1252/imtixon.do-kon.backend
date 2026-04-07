// src/auth/dto/register.dto.ts
import { IsString, IsEnum, MinLength, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'; // ✅ YANGI
import { Role } from '../../common/enums/role.enum';

export class RegisterDto {
  @ApiProperty({ example: 'kassir1', description: 'Unikal username' }) // ✅ YANGI
  @IsString()
  username: string;

  @ApiProperty({ example: 'Alisher Karimov', description: "To'liq ism" }) // ✅ YANGI
  @IsString()
  fullName: string;

  @ApiProperty({ example: 'parol123', minLength: 6 }) // ✅ YANGI
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ enum: Role, example: Role.CASHIER }) // ✅ YANGI: optional field
  @IsEnum(Role)
  @IsOptional()
  role?: Role;
}