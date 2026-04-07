// src/app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';
// import { SalesModule } from './sales/sales.module';
// import { DebtsModule } from './debts/debts.module';
// import { WriteOffsModule } from './write-offs/write-offs.module';
// import { ExpensesModule } from './expenses/expenses.module';
// import { AdminModule } from './admin/admin.module';

// Entities
import { User } from './users/user.entity';
import { Product } from './products/product.entity';
import { StockBatch } from './inventory/stock-batch.entity';
import { Order } from './sales/order.entity';
import { OrderItem } from './sales/order-item.entity';
import { Debt } from './debts/debt.entity';
import { Expense } from './expenses/expense.entity';
import { WriteOff } from './write-offs/write-off.entity';
import { SalesModule } from './sales/sales.module';
import { DebtsModule } from './debts/debts.module';
import { WriteOffsModule } from './write-offs/write-offs.module';
import { ExpensesModule } from './expenses/expenses.module';
import { AdminModule } from './admin/admin.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USERNAME', 'postgres'),
        password: config.get<string>('DB_PASSWORD', ''),
        database: config.get<string>('DB_DATABASE', 'dokon_srm'),
        entities: [
          User, Product, StockBatch,
          Order, OrderItem, Debt,
          Expense, WriteOff,
        ],
        synchronize: config.get<string>('NODE_ENV') !== 'production',
        logging: config.get<string>('NODE_ENV') === 'development',
      }),
    }),

    AuthModule,
    ProductsModule,
    SalesModule,
    DebtsModule,
    WriteOffsModule,
    ExpensesModule,
    AdminModule,
    UsersModule
  ],
})
export class AppModule {}