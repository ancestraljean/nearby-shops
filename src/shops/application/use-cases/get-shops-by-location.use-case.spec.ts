import { Test, TestingModule } from '@nestjs/testing';
import { GetShopsByLocationUseCase } from './get-shops-by-location.use-case';
import { ShopRepositoryPort, Shop, Category, GeoLocation } from '../../domain';

describe('GetShopsByLocationUseCase - Unit Tests', () => {
  let useCase: GetShopsByLocationUseCase;
  let mockRepository: jest.Mocked<ShopRepositoryPort>;

  beforeEach(async () => {
    // Mock del repositorio
    mockRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findNearby: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetShopsByLocationUseCase,
        {
          provide: 'ShopRepositoryPort',
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetShopsByLocationUseCase>(GetShopsByLocationUseCase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('debe buscar comercios cercanos exitosamente', async () => {
      // Arrange
      const latitude = 40.4168;
      const longitude = -3.7038;
      const mockShop = Shop.create(
        '507f1f77bcf86cd799439011',
        'Café Central',
        'Café histórico en el centro',
        Category.CAFE,
        new GeoLocation(longitude, latitude),
      );

      const mockShopsWithDistance = [
        {
          shop: mockShop,
          distancia: 1500, // 1.5 km
        },
      ];

      mockRepository.findNearby.mockResolvedValue(mockShopsWithDistance);

      // Act
      const result = await useCase.execute({
        latitude,
        longitude,
      });

      // Assert
      expect(mockRepository.findNearby).toHaveBeenCalledWith(
        latitude,
        longitude,
        undefined,
      );
      expect(mockRepository.findNearby).toHaveBeenCalledTimes(1);
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: '507f1f77bcf86cd799439011',
        nombre: 'Café Central',
        categoria: Category.CAFE,
        distancia: 1500,
        distanciaKm: 1.5,
      });
    });

    it('debe filtrar por categoría cuando se proporciona', async () => {
      // Arrange
      const latitude = 40.4168;
      const longitude = -3.7038;
      const categoria = Category.PUB;

      mockRepository.findNearby.mockResolvedValue([]);

      // Act
      await useCase.execute({
        latitude,
        longitude,
        categoria,
      });

      // Assert
      expect(mockRepository.findNearby).toHaveBeenCalledWith(
        latitude,
        longitude,
        categoria,
      );
    });

    it('debe retornar array vacío si no hay comercios cercanos', async () => {
      // Arrange
      mockRepository.findNearby.mockResolvedValue([]);

      // Act
      const result = await useCase.execute({
        latitude: 40.4168,
        longitude: -3.7038,
      });

      // Assert
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });

    it('debe calcular distanciaKm correctamente', async () => {
      // Arrange
      const mockShop = Shop.create(
        'test-id',
        'Test Shop',
        'Test Description',
        Category.SHOPPING,
        new GeoLocation(-3.7038, 40.4168),
      );

      mockRepository.findNearby.mockResolvedValue([
        { shop: mockShop, distancia: 5432 }, // 5.432 km
      ]);

      // Act
      const result = await useCase.execute({
        latitude: 40.4168,
        longitude: -3.7038,
      });

      // Assert
      expect(result[0].distancia).toBe(5432);
      expect(result[0].distanciaKm).toBe(5.43); // redondeado a 2 decimales
    });

    it('debe validar coordenadas inválidas - latitud fuera de rango', async () => {
      // Act & Assert
      await expect(
        useCase.execute({
          latitude: 91, // inválido
          longitude: -3.7038,
        }),
      ).rejects.toThrow('La latitud debe estar entre -90 y 90 grados');
    });

    it('debe validar coordenadas inválidas - longitud fuera de rango', async () => {
      // Act & Assert
      await expect(
        useCase.execute({
          latitude: 40.4168,
          longitude: 181, // inválido
        }),
      ).rejects.toThrow('La longitud debe estar entre -180 y 180 grados');
    });

    it('debe validar coordenadas NaN', async () => {
      // Act & Assert
      await expect(
        useCase.execute({
          latitude: NaN,
          longitude: -3.7038,
        }),
      ).rejects.toThrow('Las coordenadas deben ser números válidos');
    });

    it('debe manejar múltiples comercios ordenados por distancia', async () => {
      // Arrange
      const shop1 = Shop.create(
        'id1',
        'Shop 1',
        'Descripción 1',
        Category.CAFE,
        new GeoLocation(-3.7038, 40.4168),
      );
      const shop2 = Shop.create(
        'id2',
        'Shop 2',
        'Descripción 2',
        Category.CAFE,
        new GeoLocation(-3.7050, 40.4170),
      );
      const shop3 = Shop.create(
        'id3',
        'Shop 3',
        'Descripción 3',
        Category.CAFE,
        new GeoLocation(-3.7060, 40.4180),
      );

      mockRepository.findNearby.mockResolvedValue([
        { shop: shop1, distancia: 1000 },
        { shop: shop2, distancia: 2000 },
        { shop: shop3, distancia: 3000 },
      ]);

      // Act
      const result = await useCase.execute({
        latitude: 40.4168,
        longitude: -3.7038,
      });

      // Assert
      expect(result).toHaveLength(3);
      expect(result[0].distancia).toBe(1000);
      expect(result[1].distancia).toBe(2000);
      expect(result[2].distancia).toBe(3000);
    });
  });
});
