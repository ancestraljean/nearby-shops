import { ApiProperty } from '@nestjs/swagger';
import { ShopResponseDto } from './shop-response.dto';

/**
 * DTO de respuesta para detalles de un comercio
 * Incluye información del rating externo de FoodStars
 */
export class ShopDetailsResponseDto extends ShopResponseDto {
  @ApiProperty({
    example: 4.5,
    nullable: true,
    description: 'Rating de FoodStars (0-5) o null si no está disponible',
    minimum: 0,
    maximum: 5,
  })
  rating: number | null;
}
