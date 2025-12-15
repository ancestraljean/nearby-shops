/**
 * Value Object que representa una ubicación geográfica según el estándar GeoJSON Point
 * Inmutable y con validaciones de dominio
 */
export class GeoLocation {
  public readonly type: 'Point' = 'Point';
  public readonly coordinates: [number, number]; // [longitud, latitud]

  constructor(longitude: number, latitude: number) {
    this.validateCoordinates(longitude, latitude);
    this.coordinates = [longitude, latitude];
  }

  /**
   * Valida que las coordenadas estén dentro de rangos válidos
   */
  private validateCoordinates(longitude: number, latitude: number): void {
    if (longitude < -180 || longitude > 180) {
      throw new Error(
        `Longitud inválida: ${longitude}. Debe estar entre -180 y 180.`,
      );
    }

    if (latitude < -90 || latitude > 90) {
      throw new Error(
        `Latitud inválida: ${latitude}. Debe estar entre -90 y 90.`,
      );
    }
  }

  /**
   * Retorna la longitud
   */
  get longitude(): number {
    return this.coordinates[0];
  }

  /**
   * Retorna la latitud
   */
  get latitude(): number {
    return this.coordinates[1];
  }

  /**
   * Convierte el Value Object a formato plano para persistencia
   */
  toJSON() {
    return {
      type: this.type,
      coordinates: this.coordinates,
    };
  }

  /**
   * Crea una instancia desde un objeto plano
   */
  static fromJSON(data: {
    type: string;
    coordinates: [number, number];
  }): GeoLocation {
    if (data.type !== 'Point') {
      throw new Error('El tipo debe ser "Point"');
    }
    return new GeoLocation(data.coordinates[0], data.coordinates[1]);
  }

  /**
   * Compara si dos ubicaciones son iguales
   */
  equals(other: GeoLocation): boolean {
    return (
      this.coordinates[0] === other.coordinates[0] &&
      this.coordinates[1] === other.coordinates[1]
    );
  }
}
