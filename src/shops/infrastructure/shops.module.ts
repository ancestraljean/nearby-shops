import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';

// Domain
import { ShopRepositoryPort, RatingServicePort } from '../domain';

// Application
import {
  GetShopsByLocationUseCase,
  GetShopDetailsUseCase,
} from '../application';

// Infrastructure
import { ShopDocument, ShopSchema } from './persistence/schemas/shop.schema';
import { ShopRepository } from './persistence/repositories/shop.repository';
import { FoodStarsAdapter } from './http/adapters/foodstars.adapter';
import { FoodStarsMockAdapter } from './http/adapters/foodstars-mock.adapter';
import { ShopController } from './http/controllers/shop.controller';

/**
 * Módulo principal de Shops
 * Configura la inyección de dependencias siguiendo Arquitectura Hexagonal
 */
@Module({
  imports: [
    // MongoDB con Mongoose
    MongooseModule.forFeature([
      {
        name: ShopDocument.name,
        schema: ShopSchema,
      },
    ]),

    // HttpModule para consumir APIs externas
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 3,
    }),
  ],

  controllers: [ShopController],

  providers: [
    // Use Cases
    GetShopsByLocationUseCase,
    GetShopDetailsUseCase,

    // Repository Implementation (vinculado al puerto)
    {
      provide: 'ShopRepositoryPort',
      useClass: ShopRepository,
    },

    // External Service Adapter (vinculado al puerto)
    // Usar mock en desarrollo, adapter real en producción
    {
      provide: 'RatingServicePort',
      useClass:
        process.env.NODE_ENV === 'production'
          ? FoodStarsAdapter
          : FoodStarsMockAdapter,
    },
  ],

  exports: [
    // Exportar casos de uso por si otros módulos los necesitan
    GetShopsByLocationUseCase,
    GetShopDetailsUseCase,
  ],
})
export class ShopsModule {}
