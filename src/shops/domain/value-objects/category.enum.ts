/**
 * Enum de categorías de comercios
 * Define los tipos de establecimientos soportados por el sistema
 */
export enum Category {
  SHOPPING = 'SHOPPING',
  CAFE = 'CAFE',
  PUB = 'PUB',
}

/**
 * Valida si un string es una categoría válida
 */
export function isValidCategory(value: string): value is Category {
  return Object.values(Category).includes(value as Category);
}
