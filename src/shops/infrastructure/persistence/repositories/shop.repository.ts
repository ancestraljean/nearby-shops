import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Shop,
  ShopRepositoryPort,
  ShopWithDistance,
  Category,
  GeoLocation,
} from '../../../domain';
import { ShopDocument } from '../schemas/shop.schema';

/**
 * Implementación del repositorio de Shops usando Mongoose
 * Implementa el puerto ShopRepositoryPort definido en el dominio
 */
@Injectable()
export class ShopRepository implements ShopRepositoryPort {
  constructor(
    @InjectModel(ShopDocument.name)
    private readonly shopModel: Model<ShopDocument>,
  ) {}

  /**
   * Guarda un comercio en MongoDB
   */
  async save(shop: Shop): Promise<Shop> {
    const shopData = {
      nombre: shop.nombre,
      descripcion: shop.descripcion,
      categoria: shop.categoria,
      ubicacion: shop.ubicacion.toJSON(),
    };

    // Si tiene ID, actualizar; si no, crear nuevo
    if (shop.id) {
      const updated = await this.shopModel.findByIdAndUpdate(
        shop.id,
        shopData,
        { new: true, upsert: true },
      );
      return this.toDomain(updated);
    } else {
      const created = await this.shopModel.create(shopData);
      return this.toDomain(created);
    }
  }

  /**
   * Busca un comercio por su ID
   */
  async findById(id: string): Promise<Shop | null> {
    const shopDocument = await this.shopModel.findById(id).exec();

    if (!shopDocument) {
      return null;
    }

    return this.toDomain(shopDocument);
  }

  /**
   * Busca comercios cercanos usando consultas geoespaciales
   * Radio fijo de 100km (100,000 metros)
   * Utiliza $geoNear aggregation para ordenar por distancia
   */
  async findNearby(
    latitude: number,
    longitude: number,
    category?: Category,
  ): Promise<ShopWithDistance[]> {
    const MAX_DISTANCE_METERS = 100000; // 100 km

    // Construir pipeline de agregación
    const pipeline: any[] = [
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: [longitude, latitude], // [lon, lat] según GeoJSON
          },
          distanceField: 'distancia',
          maxDistance: MAX_DISTANCE_METERS,
          spherical: true, // Usar geometría esférica (tierra redonda)
          // Si hay categoría, agregar query
          ...(category && { query: { categoria: category } }),
        },
      },
    ];

    const results = await this.shopModel.aggregate(pipeline).exec();

    return results.map((doc) => ({
      shop: this.toDomainFromPlain(doc),
      distancia: doc.distancia,
    }));
  }

  /**
   * Convierte un documento de Mongoose a entidad de dominio
   */
  private toDomain(document: ShopDocument): Shop {
    return Shop.fromPersistence({
      id: document._id.toString(),
      nombre: document.nombre,
      descripcion: document.descripcion,
      categoria: document.categoria,
      ubicacion: GeoLocation.fromJSON(document.ubicacion),
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
    });
  }

  /**
   * Convierte un objeto plano (de aggregation) a entidad de dominio
   */
  private toDomainFromPlain(doc: any): Shop {
    return Shop.fromPersistence({
      id: doc._id.toString(),
      nombre: doc.nombre,
      descripcion: doc.descripcion,
      categoria: doc.categoria,
      ubicacion: GeoLocation.fromJSON(doc.ubicacion),
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }
}
