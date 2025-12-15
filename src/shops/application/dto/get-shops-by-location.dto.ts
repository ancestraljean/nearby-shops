import { IsLatitude, IsLongitude, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Category } from '../../domain';

/**
 * DTO de entrada para el caso de uso GetShopsByLocation
 * Valida los parámetros de búsqueda geoespacial
 */
export class GetShopsByLocationDto {
  @ApiProperty({
    description: 'Latitud del punto de búsqueda',
    example: 40.4168,
    minimum: -90,
    maximum: 90,
    type: Number,
  })
  @IsLatitude({
    message: 'La latitud debe estar entre -90 y 90 grados',
  })
  latitude: number;

  @ApiProperty({
    description: 'Longitud del punto de búsqueda',
    example: -3.7038,
    minimum: -180,
    maximum: 180,
    type: Number,
  })
  @IsLongitude({
    message: 'La longitud debe estar entre -180 y 180 grados',
  })
  longitude: number;

  @ApiProperty({
    description: 'Categoría del comercio para filtrar',
    enum: Category,
    example: Category.CAFE,
    required: false,
  })
  @IsOptional()
  @IsEnum(Category, {
    message: 'La categoría debe ser: SHOPPING, CAFE o PUB',
  })
  categoria?: Category;
}
