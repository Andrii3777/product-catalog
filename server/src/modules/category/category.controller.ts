import {
  Controller,
  Get,
  Param,
  Query,
  HttpStatus,
  ParseIntPipe,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { ResponseDto, formatResponse } from '../../utils/response.util';
import { ApiQuery } from '@nestjs/swagger';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  async getCategoriesTree(): Promise<ResponseDto> {
    const categories = await this.categoryService.getCategoriesTree();
    return formatResponse(
      true,
      HttpStatus.OK,
      'Categories tree retrieved successfully',
      categories,
    );
  }

  @Get(':id/products')
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
    example: 10,
  })
  @ApiQuery({
    name: 'minPrice',
    required: false,
    type: Number,
    description: 'Minimum price filter',
    example: 10,
  })
  @ApiQuery({
    name: 'maxPrice',
    required: false,
    type: Number,
    description: 'Maximum price filter',
    example: 10000,
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ['price', 'name', 'createdAt'],
    description: 'Field to sort by',
  })
  @ApiQuery({
    name: 'order',
    required: false,
    enum: ['ASC', 'DESC'],
    description: 'Sort order',
  })
  @ApiQuery({ name: 'order', required: false, enum: ['ASC', 'DESC'] })
  async getCategoryProducts(
    @Param('id') id: string,
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 3,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('sortBy') sortBy?: string,
    @Query('order') order?: string,
  ): Promise<ResponseDto> {
    const filters = {
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      sortBy: sortBy as 'price' | 'name' | 'createdAt' | undefined,
      order: order as 'ASC' | 'DESC' | undefined,
    };

    const products = await this.categoryService.getCategoryProducts(
      id,
      { page, limit },
      filters,
    );

    return formatResponse(
      true,
      HttpStatus.OK,
      'Category products retrieved successfully',
      products,
    );
  }
}
