// src/main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, ClassSerializerInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'; // ✅ YANGI: Swagger import
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector)),
  );

  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  });

  // ✅ YANGI: Swagger Document konfiguratsiyasi
  const config = new DocumentBuilder()
    .setTitle("Do'kon SRM API")
    .setDescription(
      `
      ## Do'kon SRM — Oziq-ovqat va Meva-Sabzavot Do'koni Boshqaruv Tizimi
      
      ### Asosiy modullar:
      - **Auth** — Login, Register, JWT token
      - **Products** — Mahsulotlar va partiyalar (Batch)
      - **Sales** — Kassa, sotuv qilish
      - **Debts** — Qarzdorlar boshqaruvi
      - **Write-offs** — Spisaniye (zarar hisobi)
      - **Expenses** — Harajatlar
      - **Admin** — Moliyaviy hisobotlar va dashboard
      
      ### Autentifikatsiya:
      Login qilib olingan **Bearer Token** ni yuqoridagi "Authorize" tugmasi orqali kiriting.
    `,
    )
    .setVersion('1.0')
    .addBearerAuth(
      // ✅ YANGI: JWT Bearer auth Swagger UI da ko'rinishi uchun
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        in: 'header',
      },
      'JWT-auth', // Bu nom @ApiBearerAuth('JWT-auth') da ishlatiladi
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // ✅ YANGI: /api/docs da Swagger UI ochiladi
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true, // ✅ Token saqlansa, sahifa yangilananda ham qoladi
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Server: http://localhost:${port}/api/v1`);
  console.log(`📚 Swagger: http://localhost:${port}/api/docs`); // ✅ YANGI: Swagger URL
}
bootstrap();