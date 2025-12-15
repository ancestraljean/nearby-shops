import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Category } from '../../../domain';

/**
 * Subdocumento para representar ubicación GeoJSON Point
 */
class GeoLocationSchema {
  @Prop({ type: String, enum: ['Point'], required: true, default: 'Point' })
  type: string;

  @Prop({
    type: [Number],
    required: true,
    validate: {
      validator: function (coords: number[]) {
        return (
          coords.length === 2 &&
          coords[0] >= -180 &&
          coords[0] <= 180 && // longitud
          coords[1] >= -90 &&
          coords[1] <= 90 // latitud
        );
      },
      message: 'Coordenadas inválidas: [longitud, latitud]',
    },
  })
  coordinates: [number, number]; // [longitud, latitud]
}

/**
 * Schema de Mongoose para la colección de Shops
 * Incluye índice 2dsphere para consultas geoespaciales
 */
@Schema({
  collection: 'shops',
  timestamps: true, // Añade createdAt y updatedAt automáticamente
  versionKey: false, // Desactiva __v
})
export class ShopDocument extends Document {
  @Prop({ required: true, maxlength: 200 })
  nombre: string;

  @Prop({ required: true, maxlength: 1000 })
  descripcion: string;

  @Prop({
    type: String,
    enum: Category,
    required: true,
  })
  categoria: Category;

  @Prop({
    type: GeoLocationSchema,
    required: true,
  })
  ubicacion: {
    type: string;
    coordinates: [number, number];
  };

  createdAt: Date;
  updatedAt: Date;
}

export const ShopSchema = SchemaFactory.createForClass(ShopDocument);

// Crear índice 2dsphere explícitamente
ShopSchema.index({ ubicacion: '2dsphere' });

// Opcional: índices adicionales para mejorar performance
ShopSchema.index({ categoria: 1 }); // Para filtros por categoría
ShopSchema.index({ createdAt: -1 }); // Para ordenar por fecha
