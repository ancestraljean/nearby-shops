import {
  Controller,
  Get,
  Query,
  Param,
  HttpCode,
  HttpStatus,
  ParseFloatPipe,
  ValidationPipe,
  UsePipes,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import {
  GetShopsByLocationUseCase,
  GetShopDetailsUseCase,
  GetShopsByLocationDto,
  ShopWithDistanceDto,
  ShopDetailsResponseDto,
} from '../../../application';
import { Category } from '../../../domain';

/**
 * Controller REST para gestión de Shops
 * Expone endpoints HTTP que invocan casos de uso
 */
@ApiTags('Shops')
@Controller('shops')
export class ShopController {
  constructor(
    private readonly getShopsByLocationUseCase: GetShopsByLocationUseCase,
    private readonly getShopDetailsUseCase: GetShopDetailsUseCase,
  ) {}

  /**
   * GET /shops/nearby
   * Busca comercios cercanos a una ubicación geográfica
   * Radio: 100km
   *
   * Query params:
   * - latitude: number (required)
   * - longitude: number (required)
   * - categoria: SHOPPING | CAFE | PUB (optional)
   *
   * @example
   * GET /shops/nearby?latitude=40.4168&longitude=-3.7038&categoria=CAFE
   */
  @Get('nearby')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiOperation({
    summary: 'Buscar comercios cercanos',
    description:
      'Busca comercios en un radio de 100km desde una ubicación geográfica. Los resultados están ordenados por cercanía.',
  })
  @ApiQuery({
    name: 'latitude',
    type: Number,
    description: 'Latitud del punto de búsqueda (-90 a 90)',
    example: 40.4168,
  })
  @ApiQuery({
    name: 'longitude',
    type: Number,
    description: 'Longitud del punto de búsqueda (-180 a 180)',
    example: -3.7038,
  })
  @ApiQuery({
    name: 'categoria',
    enum: Category,
    required: false,
    description: 'Filtrar por categoría de comercio',
    example: Category.CAFE,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de comercios cercanos ordenados por distancia',
    type: [ShopWithDistanceDto],
  })
  @ApiResponse({
    status: 400,
    description: 'Parámetros de búsqueda inválidos',
  })
  async findNearby(
    @Query('latitude', ParseFloatPipe) latitude: number,
    @Query('longitude', ParseFloatPipe) longitude: number,
    @Query('categoria') categoria?: Category,
  ): Promise<ShopWithDistanceDto[]> {
    const dto: GetShopsByLocationDto = {
      latitude,
      longitude,
      categoria,
    };

    return await this.getShopsByLocationUseCase.execute(dto);
  }

  /**
   * GET /shops/:id
   * Obtiene detalles de un comercio específico
   * Incluye rating de FoodStars API
   *
   * @example
   * GET /shops/507f1f77bcf86cd799439011
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Obtener detalles de un comercio',
    description:
      'Obtiene información detallada de un comercio específico, incluyendo su rating de FoodStars API.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'ID del comercio',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Detalles del comercio',
    type: ShopDetailsResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Comercio no encontrado',
  })
  async findById(@Param('id') id: string): Promise<ShopDetailsResponseDto> {
    return await this.getShopDetailsUseCase.execute(id);
  }
}
