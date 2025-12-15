import { Shop, ShopWithDistance } from '../../domain';
import {
  ShopResponseDto,
  ShopWithDistanceDto,
  ShopDetailsResponseDto,
} from '../dto';

/**
 * Mapper para convertir entidades de dominio a DTOs
 * Separa la representación del dominio de la representación HTTP
 */
export class ShopMapper {
  /**
   * Convierte una entidad Shop a ShopResponseDto
   */
  static toResponseDto(shop: Shop): ShopResponseDto {
    return {
      id: shop.id,
      nombre: shop.nombre,
      descripcion: shop.descripcion,
      categoria: shop.categoria,
      ubicacion: shop.ubicacion.toJSON(),
      createdAt: shop.createdAt,
      updatedAt: shop.updatedAt,
    };
  }

  /**
   * Convierte un ShopWithDistance a ShopWithDistanceDto
   */
  static toWithDistanceDto(
    shopWithDistance: ShopWithDistance,
  ): ShopWithDistanceDto {
    const baseDto = this.toResponseDto(shopWithDistance.shop);
    return {
      ...baseDto,
      distancia: shopWithDistance.distancia,
      distanciaKm: Math.round((shopWithDistance.distancia / 1000) * 100) / 100, // redondeado a 2 decimales
    };
  }

  /**
   * Convierte una entidad Shop con rating a ShopDetailsResponseDto
   */
  static toDetailsDto(shop: Shop, rating: number | null): ShopDetailsResponseDto {
    const baseDto = this.toResponseDto(shop);
    return {
      ...baseDto,
      rating,
    };
  }
}
