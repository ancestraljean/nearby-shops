import { Category } from '../value-objects/category.enum';
import { GeoLocation } from '../value-objects/geo-location.vo';

/**
 * Entidad Shop del dominio
 * Representa un comercio con sus atributos y comportamiento de negocio
 * Entidad pura sin dependencias de frameworks
 */
export class Shop {
  constructor(
    public readonly id: string,
    public readonly nombre: string,
    public readonly descripcion: string,
    public readonly categoria: Category,
    public readonly ubicacion: GeoLocation,
    public readonly createdAt?: Date,
    public readonly updatedAt?: Date,
  ) {
    this.validate();
  }

  /**
   * Valida las reglas de negocio de la entidad Shop
   */
  private validate(): void {
    if (!this.nombre || this.nombre.trim().length === 0) {
      throw new Error('El nombre del comercio es obligatorio');
    }

    if (this.nombre.length > 200) {
      throw new Error('El nombre no puede exceder los 200 caracteres');
    }

    if (!this.descripcion || this.descripcion.trim().length === 0) {
      throw new Error('La descripción del comercio es obligatoria');
    }

    if (this.descripcion.length > 1000) {
      throw new Error('La descripción no puede exceder los 1000 caracteres');
    }

    if (!this.categoria) {
      throw new Error('La categoría del comercio es obligatoria');
    }

    if (!this.ubicacion) {
      throw new Error('La ubicación del comercio es obligatoria');
    }
  }

  /**
   * Crea una nueva instancia de Shop
   * Factory method para construcción explícita
   */
  static create(
    id: string,
    nombre: string,
    descripcion: string,
    categoria: Category,
    ubicacion: GeoLocation,
  ): Shop {
    return new Shop(
      id,
      nombre,
      descripcion,
      categoria,
      ubicacion,
      new Date(),
      new Date(),
    );
  }

  /**
   * Reconstruye una instancia desde persistencia
   */
  static fromPersistence(data: {
    id: string;
    nombre: string;
    descripcion: string;
    categoria: Category;
    ubicacion: GeoLocation;
    createdAt?: Date;
    updatedAt?: Date;
  }): Shop {
    return new Shop(
      data.id,
      data.nombre,
      data.descripcion,
      data.categoria,
      data.ubicacion,
      data.createdAt,
      data.updatedAt,
    );
  }

  /**
   * Convierte la entidad a un objeto plano
   */
  toJSON() {
    return {
      id: this.id,
      nombre: this.nombre,
      descripcion: this.descripcion,
      categoria: this.categoria,
      ubicacion: this.ubicacion.toJSON(),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * Verifica si el comercio pertenece a una categoría específica
   */
  isCategory(category: Category): boolean {
    return this.categoria === category;
  }
}
