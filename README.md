# Shop API - Arquitectura Hexagonal

API RESTful para gestión de comercios con búsqueda geoespacial, construida con **NestJS**, **MongoDB** y **Arquitectura Hexagonal**.

## Características

- **Arquitectura Hexagonal (Clean Architecture)**: Separación clara entre Dominio, Aplicación e Infraestructura
- **Búsqueda Geoespacial**: Encuentra comercios cercanos usando MongoDB con índices 2dsphere
- **Integración Externa**: Consume API de FoodStars para ratings con manejo resiliente de fallos
- **SOLID Principles**: Código mantenible y escalable
- **TypeScript**: Type-safety completo
- **Validación automática**: DTOs validados con class-validator

## Arquitectura

```
src/shops/
├── domain/              # Lógica de negocio pura (sin dependencias)
│   ├── entities/        # Shop entity
│   ├── value-objects/   # GeoLocation, Category
│   └── ports/           # Interfaces (Repository, RatingService)
│
├── application/         # Casos de uso
│   ├── use-cases/       # GetShopsByLocation, GetShopDetails
│   ├── dto/             # DTOs de entrada/salida
│   └── mappers/         # Mappers: Entity → DTO
│
└── infrastructure/      # Implementaciones técnicas
    ├── persistence/     # Mongoose schemas y repositories
    ├── http/            # Controllers y adaptadores HTTP
    └── shops.module.ts  # Configuración de inyección de dependencias
```

## Requisitos Previos

- Node.js >= 18
- MongoDB >= 6.0 (con soporte para índices 2dsphere)
- npm o yarn

## Instalación

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus configuraciones
```

## Configuración

Edita el archivo `.env`:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/shop-api
FOODSTARS_API_URL=https://api.foodstars.com
FOODSTARS_TIMEOUT=5000
CORS_ORIGIN=*
```

## Ejecutar la Aplicación

### Opción 1: Local (Node.js)

```bash
# Modo desarrollo (watch mode)
npm run start:dev

# Modo producción
npm run build
npm run start:prod
```

### Opción 2: Docker Compose (Recomendado)

```bash
# Iniciar todos los servicios (API + MongoDB)
docker-compose up -d

# Ver logs
docker-compose logs -f api

# Detener servicios
docker-compose down

# Eliminar volúmenes (datos de MongoDB)
docker-compose down -v
```

La API estará disponible en: `http://localhost:3000/api/v1`

**Documentación Swagger**: `http://localhost:3000/api/docs`

## API Endpoints

### 1. Buscar comercios cercanos

**GET** `/api/v1/shops/nearby`

Busca comercios en un radio de 100km desde una ubicación.

**Query Parameters:**
- `latitude` (number, required): Latitud del punto de búsqueda (-90 a 90)
- `longitude` (number, required): Longitud del punto de búsqueda (-180 a 180)
- `categoria` (string, optional): Filtro por categoría (`SHOPPING`, `CAFE`, `PUB`)

**Ejemplo:**
```bash
curl "http://localhost:3000/api/v1/shops/nearby?latitude=40.4168&longitude=-3.7038&categoria=CAFE"
```

**Respuesta:**
```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "nombre": "Café Central",
    "descripcion": "Café histórico en el centro de Madrid",
    "categoria": "CAFE",
    "ubicacion": {
      "type": "Point",
      "coordinates": [-3.7038, 40.4168]
    },
    "distancia": 1250,
    "distanciaKm": 1.25,
    "createdAt": "2025-01-15T10:00:00.000Z",
    "updatedAt": "2025-01-15T10:00:00.000Z"
  }
]
```

### 2. Obtener detalles de un comercio

**GET** `/api/v1/shops/:id`

Obtiene detalles de un comercio específico incluyendo su rating de FoodStars.

**Ejemplo:**
```bash
curl "http://localhost:3000/api/v1/shops/507f1f77bcf86cd799439011"
```

**Respuesta:**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "nombre": "Café Central",
  "descripcion": "Café histórico en el centro de Madrid",
  "categoria": "CAFE",
  "ubicacion": {
    "type": "Point",
    "coordinates": [-3.7038, 40.4168]
  },
  "rating": 4.5,
  "createdAt": "2025-01-15T10:00:00.000Z",
  "updatedAt": "2025-01-15T10:00:00.000Z"
}
```

## Modelo de Datos

### Shop Entity

```typescript
{
  id: string,
  nombre: string,              // max 200 chars
  descripcion: string,         // max 1000 chars
  categoria: "SHOPPING" | "CAFE" | "PUB",
  ubicacion: {
    type: "Point",
    coordinates: [longitude, latitude]  // GeoJSON Point
  },
  createdAt: Date,
  updatedAt: Date
}
```

## Características Técnicas

### Búsqueda Geoespacial
- Utiliza índices **2dsphere** de MongoDB
- Radio de búsqueda: **100 km**
- Ordenado por distancia (más cercano primero)
- Operador `$geoNear` para performance óptima

### Integración Externa (FoodStars API)
- **Circuit Breaker**: Si la API falla, devuelve `rating: null`
- **Timeout**: 5 segundos configurable
- **Resiliente**: No afecta la disponibilidad del sistema principal

### Principios SOLID Aplicados
- **Single Responsibility**: Cada clase tiene una única razón de cambio
- **Open/Closed**: Abierto a extensión, cerrado a modificación
- **Liskov Substitution**: Value Objects intercambiables
- **Interface Segregation**: Puertos específicos y cohesivos
- **Dependency Inversion**: Dominio define interfaces, infraestructura las implementa

## Testing

### Tests Unitarios

Tests para casos de uso sin tocar la base de datos real (mocks de repositorios):

```bash
# Ejecutar todos los tests unitarios
npm run test

# Ejecutar tests en modo watch
npm run test:watch

# Ejecutar test específico
npm run test get-shops-by-location.use-case.spec

# Ver coverage
npm run test:cov
```

**Archivos de tests unitarios:**
- `src/shops/application/use-cases/get-shops-by-location.use-case.spec.ts`
- `src/shops/application/use-cases/get-shop-details.use-case.spec.ts`

### Tests E2E (End-to-End)

Tests de integración usando **mongodb-memory-server** (MongoDB en memoria):

```bash
# Ejecutar tests E2E
npm run test:e2e
```

**Características:**
- ✅ No requiere MongoDB instalado
- ✅ Base de datos en memoria (rápido y aislado)
- ✅ Tests de endpoints completos con validaciones
- ✅ Prueba búsquedas geoespaciales reales

**Archivo de tests E2E:**
- `test/shops.e2e-spec.ts`

### Cobertura de Tests

Los tests cubren:
- ✅ Validaciones de entrada (coordenadas, categorías)
- ✅ Búsqueda geoespacial con radio de 100km
- ✅ Filtrado por categoría
- ✅ Ordenamiento por distancia
- ✅ Manejo de errores (404, validaciones)
- ✅ Resiliencia del servicio externo (FoodStars)
- ✅ Casos edge (comercios fuera de rango, sin resultados)

## Docker

### Dockerfile Multi-Stage

El proyecto incluye un Dockerfile optimizado con build multi-stage:

```dockerfile
# Stage 1: Builder - Compila TypeScript
# Stage 2: Production - Imagen final optimizada (~150MB)
```

**Características:**
- ✅ Imagen final pequeña usando Alpine Linux
- ✅ Usuario no-root para seguridad
- ✅ Health checks configurados
- ✅ Solo dependencias de producción

### Docker Compose

Stack completo con API + MongoDB:

```bash
# Iniciar servicios
docker-compose up -d

# La API incluye datos de ejemplo para testing
# Endpoints disponibles inmediatamente:
# - http://localhost:3000/api/v1
# - http://localhost:3000/api/docs (Swagger)
```

**Servicios incluidos:**
- `api`: NestJS API en puerto 3000
- `mongodb`: MongoDB 8.0 en puerto 27017 (con script de inicialización)

**Script de inicialización** (`mongo-init.js`):
- Crea índices geoespaciales automáticamente
- Inserta 3 comercios de ejemplo en Madrid
- Listo para testing inmediato

## Swagger / OpenAPI

Documentación interactiva disponible en: `http://localhost:3000/api/docs`

**Características:**
- ✅ Documentación completa de todos los endpoints
- ✅ Ejemplos de request/response
- ✅ Probador de API integrado
- ✅ Esquemas de DTOs documentados
- ✅ Validaciones y restricciones visibles

## Tecnologías

- **NestJS** 11.x - Framework progresivo de Node.js
- **MongoDB** 8.x - Base de datos NoSQL con soporte geoespacial
- **Mongoose** 8.x - ODM para MongoDB
- **TypeScript** 5.x - Superset tipado de JavaScript
- **Swagger/OpenAPI** - Documentación interactiva de la API
- **class-validator** - Validación de DTOs
- **Axios** - Cliente HTTP para integraciones externas
- **Jest** - Framework de testing
- **mongodb-memory-server** - MongoDB en memoria para tests E2E
- **Docker** - Containerización

## Estructura Completa del Proyecto

```
shop-api/
├── src/
│   ├── shops/
│   │   ├── domain/                         # Lógica de negocio pura
│   │   │   ├── entities/
│   │   │   ├── value-objects/
│   │   │   └── ports/
│   │   ├── application/                    # Casos de uso
│   │   │   ├── dto/
│   │   │   ├── mappers/
│   │   │   └── use-cases/
│   │   │       ├── *.spec.ts              # Tests unitarios
│   │   └── infrastructure/                 # Implementaciones
│   │       ├── persistence/
│   │       └── http/
│   ├── app.module.ts
│   └── main.ts
├── test/
│   ├── shops.e2e-spec.ts                  # Tests E2E
│   ├── mongodb-memory-server.helper.ts
│   └── jest-e2e.json
├── Dockerfile                              # Multi-stage build
├── docker-compose.yml                      # Stack completo
├── mongo-init.js                           # Script de inicialización
└── README.md
```

## Comandos Útiles

```bash
# Desarrollo
npm run start:dev              # Modo desarrollo con hot-reload
npm run build                  # Compilar TypeScript
npm run start:prod             # Producción

# Testing
npm run test                   # Tests unitarios
npm run test:watch             # Tests en modo watch
npm run test:e2e               # Tests E2E
npm run test:cov               # Coverage

# Docker
docker-compose up -d           # Iniciar servicios
docker-compose logs -f api     # Ver logs en tiempo real
docker-compose down            # Detener servicios
docker-compose down -v         # Eliminar volúmenes

# Linting
npm run lint                   # Ejecutar ESLint
npm run format                 # Formatear código con Prettier
```

## Licencia

MIT
