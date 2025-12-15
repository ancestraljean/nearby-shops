import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { ShopRepositoryPort, RatingServicePort } from '../../domain';
import { ShopDetailsResponseDto } from '../dto';
import { ShopMapper } from '../mappers/shop.mapper';

/**
 * Caso de uso: Obtener detalles de un comercio
 * Busca un comercio por ID y obtiene su rating desde FoodStars API
 * Manejo resiliente de fallos del servicio externo
 */
@Injectable()
export class GetShopDetailsUseCase {
  constructor(
    @Inject('ShopRepositoryPort')
    private readonly shopRepository: ShopRepositoryPort,
    @Inject('RatingServicePort')
    private readonly ratingService: RatingServicePort,
  ) {}

  /**
   * Ejecuta el caso de uso
   * @param shopId - Identificador del comercio
   * @returns Detalles del comercio incluyendo rating de FoodStars
   * @throws NotFoundException si el comercio no existe
   */
  async execute(shopId: string): Promise<ShopDetailsResponseDto> {
    // Validar que el ID no esté vacío
    if (!shopId || shopId.trim().length === 0) {
      throw new Error('El ID del comercio es requerido');
    }

    // Buscar el comercio en el repositorio
    const shop = await this.shopRepository.findById(shopId);

    if (!shop) {
      throw new NotFoundException(`Comercio con ID "${shopId}" no encontrado`);
    }

    // Obtener rating de FoodStars con manejo resiliente de fallos
    const rating = await this.getRatingWithFallback(shopId);

    // Mapear a DTO y retornar
    return ShopMapper.toDetailsDto(shop, rating);
  }

  /**
   * Obtiene el rating con manejo de errores resiliente
   * Si el servicio externo falla, devuelve null como valor por defecto
   */
  private async getRatingWithFallback(shopId: string): Promise<number | null> {
    try {
      return await this.ratingService.getRating(shopId);
    } catch (error) {
      // Log del error (en producción usar un logger apropiado)
      console.error(
        `Error al obtener rating de FoodStars para shop ${shopId}:`,
        error.message,
      );

      // Devolver null como valor por defecto (circuit breaker simplificado)
      return null;
    }
  }
}
