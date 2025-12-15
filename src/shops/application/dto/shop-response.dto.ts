import { ApiProperty } from '@nestjs/swagger';
import { Category } from '../../domain';

/**
 * DTO de respuesta básico para un Shop
 * Representa la información pública de un comercio
 */
export class ShopResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  id: string;

  @ApiProperty({ example: 'Café Central' })
  nombre: string;

  @ApiProperty({ example: 'Café histórico en el centro de Madrid' })
  descripcion: string;

  @ApiProperty({ enum: Category, example: Category.CAFE })
  categoria: Category;

  @ApiProperty({
    example: { type: 'Point', coordinates: [-3.7038, 40.4168] },
    description: 'Ubicación GeoJSON Point [longitud, latitud]',
  })
  ubicacion: {
    type: 'Point';
    coordinates: [number, number];
  };

  @ApiProperty({ example: '2025-01-15T10:00:00.000Z', required: false })
  createdAt?: Date;

  @ApiProperty({ example: '2025-01-15T10:00:00.000Z', required: false })
  updatedAt?: Date;
}
