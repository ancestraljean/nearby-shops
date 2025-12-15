import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { ShopsModule } from './shops/infrastructure/shops.module';

/**
 * Módulo raíz de la aplicación
 * Configura MongoDB, variables de entorno y módulos de negocio
 */
@Module({
  imports: [
    // Configuración de variables de entorno
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Conexión a MongoDB
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/shop-api',
      {
        // Opciones recomendadas para producción
        retryWrites: true,
        w: 'majority',
      },
    ),

    // Módulo de negocio: Shops
    ShopsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
