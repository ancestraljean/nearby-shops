// Script de inicialización de MongoDB
// Crea índices geoespaciales y datos de ejemplo

db = db.getSiblingDB('shop-api');

// Crear índice 2dsphere en ubicacion (necesario para búsquedas geoespaciales)
db.shops.createIndex({ ubicacion: '2dsphere' });

// Crear índices adicionales para performance
db.shops.createIndex({ categoria: 1 });
db.shops.createIndex({ createdAt: -1 });

// Insertar datos de ejemplo (opcional)
db.shops.insertMany([
  {
    nombre: 'Café Central Madrid',
    descripcion: 'Café histórico en el centro de Madrid con terraza',
    categoria: 'CAFE',
    ubicacion: {
      type: 'Point',
      coordinates: [-3.7038, 40.4168], // Puerta del Sol
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    nombre: 'Shopping Plaza Mayor',
    descripcion: 'Centro comercial en Plaza Mayor',
    categoria: 'SHOPPING',
    ubicacion: {
      type: 'Point',
      coordinates: [-3.7073, 40.4155],
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    nombre: 'Pub Irlandés Malasaña',
    descripcion: 'Pub de ambiente irlandés con música en vivo',
    categoria: 'PUB',
    ubicacion: {
      type: 'Point',
      coordinates: [-3.7033, 40.4253],
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]);

print('✅ Base de datos inicializada con índices y datos de ejemplo');
