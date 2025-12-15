/**
 * Puerto (Interface) para el servicio externo de ratings
 * Define el contrato para obtener calificaciones de FoodStars API
 * Sigue el principio de Inversión de Dependencias (SOLID)
 */
export interface RatingServicePort {
  /**
   * Obtiene el rating de un comercio desde el servicio externo FoodStars
   * @param shopId - Identificador del comercio
   * @returns Promise con el rating (número entre 0 y 5) o null si no está disponible
   */
  getRating(shopId: string): Promise<number | null>;
}
