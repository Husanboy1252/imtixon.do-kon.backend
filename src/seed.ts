// src/seed.ts — Birinchi admin yaratish
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './users/user.entity';
import * as bcrypt from 'bcryptjs';
import { Role } from './common/enums/role.enum';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const userRepo = app.get(getRepositoryToken(User));

  const existing = await userRepo.findOne({ where: { username: 'admin' } });
  if (!existing) {
    const admin = userRepo.create({
      username: 'admin',
      fullName: 'Bosh Admin',
      password: await bcrypt.hash('admin123', 12),
      role: Role.ADMIN,
    });
    await userRepo.save(admin);
    console.log('✅ Admin yaratildi: admin / admin123');
  } else {
    console.log('ℹ️  Admin allaqachon mavjud');
  }
  await app.close();
}
seed();