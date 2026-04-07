// src/users/users.service.ts — YANGI FAYL
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userRepo.find({
      select: ['id', 'username', 'fullName', 'role', 'isActive', 'createdAt'],
      order: { createdAt: 'DESC' },
    });
  }

  async toggleActive(id: string): Promise<{ message: string }> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new Error('Foydalanuvchi topilmadi');
    user.isActive = !user.isActive;
    await this.userRepo.save(user);
    return { message: `Foydalanuvchi ${user.isActive ? 'faollashtirildi' : 'bloklandi'}` };
  }
}