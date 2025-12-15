/**
 * Barrel export para la capa de dominio
 * Facilita las importaciones desde otras capas
 */

// Entities
export * from './entities/shop.entity';

// Value Objects
export * from './value-objects/category.enum';
export * from './value-objects/geo-location.vo';

// Ports
export * from './ports/shop.repository.port';
export * from './ports/rating.service.port';
