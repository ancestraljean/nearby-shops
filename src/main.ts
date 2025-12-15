import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

/**
 * Bootstrap de la aplicación NestJS
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Prefijo global para todas las rutas
  app.setGlobalPrefix('api/v1');

  // Validación automática de DTOs con class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Elimina propiedades no definidas en el DTO
      forbidNonWhitelisted: true, // Lanza error si hay propiedades extras
      transform: true, // Transforma tipos automáticamente
      transformOptions: {
        enableImplicitConversion: true, // Convierte strings a números, etc.
      },
    }),
  );

  // CORS (ajustar según necesidades)
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // Configuración de Swagger/OpenAPI
  const config = new DocumentBuilder()
    .setTitle('Shop API')
    .setDescription(
      'API RESTful para gestión de comercios con búsqueda geoespacial. Arquitectura Hexagonal con NestJS, MongoDB y principios SOLID.',
    )
    .setVersion('1.0')
    .addTag('Shops', 'Operaciones sobre comercios')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`🚀 Aplicación ejecutándose en: http://localhost:${port}/api/v1`);
  console.log(`📚 Documentación Swagger: http://localhost:${port}/api/docs`);
  console.log(`\n📍 Endpoints disponibles:`);
  console.log(`   GET /api/v1/shops/nearby?latitude=40.4168&longitude=-3.7038`);
  console.log(`   GET /api/v1/shops/:id`);
}

bootstrap();
