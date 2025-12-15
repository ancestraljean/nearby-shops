import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { GetShopDetailsUseCase } from './get-shop-details.use-case';
import {
  ShopRepositoryPort,
  RatingServicePort,
  Shop,
  Category,
  GeoLocation,
} from '../../domain';

describe('GetShopDetailsUseCase - Unit Tests', () => {
  let useCase: GetShopDetailsUseCase;
  let mockRepository: jest.Mocked<ShopRepositoryPort>;
  let mockRatingService: jest.Mocked<RatingServicePort>;

  beforeEach(async () => {
    // Mock del repositorio
    mockRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findNearby: jest.fn(),
    };

    // Mock del servicio de rating
    mockRatingService = {
      getRating: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetShopDetailsUseCase,
        {
          provide: 'ShopRepositoryPort',
          useValue: mockRepository,
        },
        {
          provide: 'RatingServicePort',
          useValue: mockRatingService,
        },
      ],
    }).compile();

    useCase = module.get<GetShopDetailsUseCase>(GetShopDetailsUseCase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('debe obtener detalles de un comercio con rating exitosamente', async () => {
      // Arrange
      const shopId = '507f1f77bcf86cd799439011';
      const mockShop = Shop.create(
        shopId,
        'Café Central',
        'Café histórico en el centro',
        Category.CAFE,
        new GeoLocation(-3.7038, 40.4168),
      );
      const mockRating = 4.5;

      mockRepository.findById.mockResolvedValue(mockShop);
      mockRatingService.getRating.mockResolvedValue(mockRating);

      // Act
      const result = await useCase.execute(shopId);

      // Assert
      expect(mockRepository.findById).toHaveBeenCalledWith(shopId);
      expect(mockRatingService.getRating).toHaveBeenCalledWith(shopId);
      expect(result).toMatchObject({
        id: shopId,
        nombre: 'Café Central',
        categoria: Category.CAFE,
        rating: 4.5,
      });
    });

    it('debe lanzar NotFoundException si el comercio no existe', async () => {
      // Arrange
      const shopId = 'nonexistent-id';
      mockRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(useCase.execute(shopId)).rejects.toThrow(NotFoundException);
      await expect(useCase.execute(shopId)).rejects.toThrow(
        'Comercio con ID "nonexistent-id" no encontrado',
      );
      expect(mockRatingService.getRating).not.toHaveBeenCalled();
    });

    it('debe retornar rating null si el servicio externo falla', async () => {
      // Arrange
      const shopId = '507f1f77bcf86cd799439011';
      const mockShop = Shop.create(
        shopId,
        'Café Central',
        'Café histórico',
        Category.CAFE,
        new GeoLocation(-3.7038, 40.4168),
      );

      mockRepository.findById.mockResolvedValue(mockShop);
      mockRatingService.getRating.mockRejectedValue(
        new Error('FoodStars API is down'),
      );

      // Act
      const result = await useCase.execute(shopId);

      // Assert
      expect(result.rating).toBeNull();
      expect(result.nombre).toBe('Café Central');
    });

    it('debe retornar rating null si el servicio externo retorna null', async () => {
      // Arrange
      const shopId = '507f1f77bcf86cd799439011';
      const mockShop = Shop.create(
        shopId,
        'Café Central',
        'Café histórico',
        Category.CAFE,
        new GeoLocation(-3.7038, 40.4168),
      );

      mockRepository.findById.mockResolvedValue(mockShop);
      mockRatingService.getRating.mockResolvedValue(null);

      // Act
      const result = await useCase.execute(shopId);

      // Assert
      expect(result.rating).toBeNull();
    });

    it('debe validar que el ID no esté vacío', async () => {
      // Act & Assert
      await expect(useCase.execute('')).rejects.toThrow(
        'El ID del comercio es requerido',
      );
      expect(mockRepository.findById).not.toHaveBeenCalled();
    });

    it('debe validar que el ID no sea solo espacios en blanco', async () => {
      // Act & Assert
      await expect(useCase.execute('   ')).rejects.toThrow(
        'El ID del comercio es requerido',
      );
      expect(mockRepository.findById).not.toHaveBeenCalled();
    });

    it('debe incluir todas las propiedades del comercio en la respuesta', async () => {
      // Arrange
      const shopId = '507f1f77bcf86cd799439011';
      const createdAt = new Date('2025-01-15T10:00:00.000Z');
      const mockShop = new Shop(
        shopId,
        'Restaurante El Gourmet',
        'Restaurante de alta cocina con vistas panorámicas',
        Category.CAFE,
        new GeoLocation(-3.7038, 40.4168),
        createdAt,
        createdAt,
      );

      mockRepository.findById.mockResolvedValue(mockShop);
      mockRatingService.getRating.mockResolvedValue(5.0);

      // Act
      const result = await useCase.execute(shopId);

      // Assert
      expect(result).toMatchObject({
        id: shopId,
        nombre: 'Restaurante El Gourmet',
        descripcion: 'Restaurante de alta cocina con vistas panorámicas',
        categoria: Category.CAFE,
        rating: 5.0,
        createdAt,
        updatedAt: createdAt,
      });
      expect(result.ubicacion).toMatchObject({
        type: 'Point',
        coordinates: [-3.7038, 40.4168],
      });
    });

    it('debe manejar diferentes valores de rating (0-5)', async () => {
      // Arrange
      const shopId = '507f1f77bcf86cd799439011';
      const mockShop = Shop.create(
        shopId,
        'Test Shop',
        'Test Description',
        Category.SHOPPING,
        new GeoLocation(-3.7038, 40.4168),
      );

      mockRepository.findById.mockResolvedValue(mockShop);

      // Test rating 0
      mockRatingService.getRating.mockResolvedValue(0);
      let result = await useCase.execute(shopId);
      expect(result.rating).toBe(0);

      // Test rating 2.5
      mockRatingService.getRating.mockResolvedValue(2.5);
      result = await useCase.execute(shopId);
      expect(result.rating).toBe(2.5);

      // Test rating 5
      mockRatingService.getRating.mockResolvedValue(5);
      result = await useCase.execute(shopId);
      expect(result.rating).toBe(5);
    });

    it('debe hacer el flujo completo: buscar shop → obtener rating → mapear DTO', async () => {
      // Arrange
      const shopId = 'test-shop-id';
      const mockShop = Shop.create(
        shopId,
        'Test Shop',
        'Description',
        Category.PUB,
        new GeoLocation(-3.7038, 40.4168),
      );

      mockRepository.findById.mockResolvedValue(mockShop);
      mockRatingService.getRating.mockResolvedValue(3.7);

      // Act
      const result = await useCase.execute(shopId);

      // Assert - Verificar que ambos métodos fueron llamados
      expect(mockRepository.findById).toHaveBeenCalledWith(shopId);
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRatingService.getRating).toHaveBeenCalledWith(shopId);
      expect(mockRatingService.getRating).toHaveBeenCalledTimes(1);
      expect(result.id).toBe(shopId);
      expect(result.rating).toBe(3.7);
    });
  });
});
