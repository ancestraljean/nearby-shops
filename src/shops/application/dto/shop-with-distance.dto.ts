import { ApiProperty } from '@nestjs/swagger';
import { ShopResponseDto } from './shop-response.dto';

/**
 * DTO de respuesta para comercios con información de distancia
 * Usado en búsquedas geoespaciales
 */
export class ShopWithDistanceDto extends ShopResponseDto {
  @ApiProperty({
    example: 1500,
    description: 'Distancia en metros desde el punto de referencia',
  })
  distancia: number;

  @ApiProperty({
    example: 1.5,
    description: 'Distancia en kilómetros (redondeada a 2 decimales)',
  })
  distanciaKm: number;
}
