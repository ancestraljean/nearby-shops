import { Injectable, Logger } from '@nestjs/common';
import { RatingServicePort } from '../../../domain';

/**
 * Mock del adaptador de FoodStars para desarrollo/testing
 * Retorna ratings simulados sin hacer peticiones HTTP reales
 */
@Injectable()
export class FoodStarsMockAdapter implements RatingServicePort {
  private readonly logger = new Logger(FoodStarsMockAdapter.name);
  private readonly ratings: Map<string, number> = new Map();

  /**
   * Obtiene un rating simulado para un comercio
   * Genera ratings consistentes basados en el ID del shop
   * @param shopId - ID del comercio
   * @returns Rating entre 0 y 5, o null si no está disponible
   */
  async getRating(shopId: string): Promise<number | null> {
    this.logger.debug(`[MOCK] Obteniendo rating para shop ${shopId}`);

    // Si ya tenemos un rating para este shop, retornarlo
    if (this.ratings.has(shopId)) {
      const rating = this.ratings.get(shopId)!;
      this.logger.debug(`[MOCK] Rating cacheado para shop ${shopId}: ${rating}`);
      return rating;
    }

    // Generar rating aleatorio pero consistente basado en el ID
    // Usar el hash del ID para que sea determinístico
    const rating = this.generateConsistentRating(shopId);

    // 10% de probabilidad de que no haya rating disponible
    if (Math.random() < 0.1) {
      this.logger.debug(`[MOCK] No hay rating disponible para shop ${shopId}`);
      return null;
    }

    // Cachear el rating
    this.ratings.set(shopId, rating);

    this.logger.debug(`[MOCK] Rating generado para shop ${shopId}: ${rating}`);
    return rating;
  }

  /**
   * Genera un rating consistente basado en el ID del shop
   * Mismo ID siempre genera el mismo rating
   */
  private generateConsistentRating(shopId: string): number {
    // Simple hash del ID para generar un número pseudo-aleatorio pero consistente
    let hash = 0;
    for (let i = 0; i < shopId.length; i++) {
      const char = shopId.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }

    // Convertir hash a número entre 0 y 5 con 1 decimal
    const rating = Math.abs(hash % 51) / 10; // 0.0 a 5.0
    return Math.round(rating * 10) / 10; // Redondear a 1 decimal
  }

  /**
   * Método para establecer un rating específico (útil para tests)
   */
  setRating(shopId: string, rating: number): void {
    if (rating < 0 || rating > 5) {
      throw new Error('Rating debe estar entre 0 y 5');
    }
    this.ratings.set(shopId, rating);
  }

  /**
   * Método para limpiar el cache de ratings (útil para tests)
   */
  clearCache(): void {
    this.ratings.clear();
  }
}
