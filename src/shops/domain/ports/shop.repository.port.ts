import { Shop } from '../entities/shop.entity';
import { Category } from '../value-objects/category.enum';

/**
 * Puerto (Interface) del Repositorio de Shops
 * Define el contrato que debe cumplir cualquier implementación de persistencia
 * Sigue el principio de Inversión de Dependencias (SOLID)
 */
export interface ShopRepositoryPort {
  /**
   * Guarda un comercio en el sistema
   * @param shop - Entidad Shop a persistir
   * @returns Promise con la entidad Shop guardada
   */
  save(shop: Shop): Promise<Shop>;

  /**
   * Busca un comercio por su identificador único
   * @param id - Identificador del comercio
   * @returns Promise con la entidad Shop o null si no existe
   */
  findById(id: string): Promise<Shop | null>;

  /**
   * Busca comercios cercanos a una ubicación geográfica
   * Utiliza un radio de búsqueda de 100km
   * @param latitude - Latitud del punto de referencia
   * @param longitude - Longitud del punto de referencia
   * @param category - Categoría opcional para filtrar resultados
   * @returns Promise con array de Shops ordenados por cercanía (incluye campo distancia en metros)
   */
  findNearby(
    latitude: number,
    longitude: number,
    category?: Category,
  ): Promise<ShopWithDistance[]>;
}

/**
 * Tipo auxiliar que extiende Shop con información de distancia
 */
export interface ShopWithDistance {
  shop: Shop;
  distancia: number; // distancia en metros
}
