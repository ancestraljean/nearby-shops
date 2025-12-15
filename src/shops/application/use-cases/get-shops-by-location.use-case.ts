import { Injectable, Inject } from '@nestjs/common';
import type { ShopRepositoryPort } from '../../domain';
import { GetShopsByLocationDto, ShopWithDistanceDto } from '../dto';
import { ShopMapper } from '../mappers/shop.mapper';

/**
 * Caso de uso: Obtener comercios por ubicación
 * Busca comercios cercanos a un punto geográfico en un radio de 100km
 * Opcionalmente filtra por categoría
 */
@Injectable()
export class GetShopsByLocationUseCase {
  constructor(
    @Inject('ShopRepositoryPort')
    private readonly shopRepository: ShopRepositoryPort,
  ) {}

  /**
   * Ejecuta el caso de uso
   * @param dto - Parámetros de búsqueda (latitud, longitud, categoría opcional)
   * @returns Array de comercios ordenados por cercanía con información de distancia
   */
  async execute(
    dto: GetShopsByLocationDto,
  ): Promise<ShopWithDistanceDto[]> {
    // Validar coordenadas
    this.validateCoordinates(dto.latitude, dto.longitude);

    // Buscar comercios cercanos usando el repositorio
    const shopsWithDistance = await this.shopRepository.findNearby(
      dto.latitude,
      dto.longitude,
      dto.categoria,
    );

    // Mapear entidades de dominio a DTOs
    return shopsWithDistance.map((shopWithDistance) =>
      ShopMapper.toWithDistanceDto(shopWithDistance),
    );
  }

  /**
   * Valida que las coordenadas sean números válidos
   */
  private validateCoordinates(latitude: number, longitude: number): void {
    if (isNaN(latitude) || isNaN(longitude)) {
      throw new Error('Las coordenadas deben ser números válidos');
    }

    if (latitude < -90 || latitude > 90) {
      throw new Error('La latitud debe estar entre -90 y 90 grados');
    }

    if (longitude < -180 || longitude > 180) {
      throw new Error('La longitud debe estar entre -180 y 180 grados');
    }
  }
}
