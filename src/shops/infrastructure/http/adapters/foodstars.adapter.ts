import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { RatingServicePort } from '../../../domain';

/**
 * Adaptador HTTP para consumir la API externa de FoodStars
 * Implementa el puerto RatingServicePort
 */
@Injectable()
export class FoodStarsAdapter implements RatingServicePort {
  private readonly logger = new Logger(FoodStarsAdapter.name);
  private readonly baseUrl: string;
  private readonly timeout: number;

  constructor(private readonly httpService: HttpService) {
    // URL base de la API ficticia (configurable vía env vars)
    this.baseUrl =
      process.env.FOODSTARS_API_URL || 'https://api.foodstars.com';
    this.timeout = parseInt(process.env.FOODSTARS_TIMEOUT || '5000', 10);
  }

  /**
   * Obtiene el rating de un comercio desde FoodStars API
   * Endpoint: GET /foodstars/:id/rating
   * @param shopId - ID del comercio
   * @returns Rating (0-5) o null si no está disponible
   */
  async getRating(shopId: string): Promise<number | null> {
    try {
      const url = `${this.baseUrl}/foodstars/${shopId}/rating`;

      this.logger.debug(`Consultando rating para shop ${shopId}: ${url}`);

      // Realizar petición HTTP con timeout
      const response = await firstValueFrom(
        this.httpService.get<FoodStarsRatingResponse>(url, {
          timeout: this.timeout,
          validateStatus: (status) => status < 500, // No lanzar error en 4xx
        }),
      );

      // Manejo de códigos de estado
      if (response.status === 404) {
        this.logger.warn(`Rating no encontrado para shop ${shopId}`);
        return null;
      }

      if (response.status !== 200) {
        this.logger.error(
          `Error HTTP ${response.status} al obtener rating de shop ${shopId}`,
        );
        return null;
      }

      // Validar y retornar rating
      const rating = response.data?.rating;

      if (typeof rating !== 'number' || rating < 0 || rating > 5) {
        this.logger.warn(`Rating inválido recibido para shop ${shopId}: ${rating}`);
        return null;
      }

      this.logger.debug(`Rating obtenido para shop ${shopId}: ${rating}`);
      return rating;
    } catch (error) {
      // Manejo de errores de red, timeout, etc.
      this.logger.error(
        `Error al consultar FoodStars API para shop ${shopId}: ${error.message}`,
        error.stack,
      );

      // Circuit breaker: devolver null en lugar de propagar el error
      return null;
    }
  }
}

/**
 * Interface para la respuesta esperada de FoodStars API
 */
interface FoodStarsRatingResponse {
  rating: number; // 0-5
}
