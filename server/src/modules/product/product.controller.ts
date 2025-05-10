import {
  Controller,
  Get,
  Param,
  HttpStatus,
  Query,
  UsePipes,
  ValidationPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ResponseDto, formatResponse } from '../../utils/response.util';
import { CategoryProductsQueryDto } from './dto/category-products-query.dto';
import { SearchQueryDto, PopularQueryDto } from './dto/product-query.dto';
import { PaginationDto } from '../utils/dto/pagination.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { Request } from 'express';
import { OptionalAuthGuard } from '../auth/guards/optional-auth.guard';

@ApiTags('Products')
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Products retrieved successfully',
  })
  async getAllProducts(@Query() query: PaginationDto): Promise<ResponseDto> {
    const products = await this.productService.getAllProducts(query);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Products retrieved successfully',
      products,
    );
  }

  @Get('search')
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Products found successfully',
  })
  async searchProducts(@Query() query: SearchQueryDto): Promise<ResponseDto> {
    const products = await this.productService.searchProducts(query);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Products found successfully',
      products,
    );
  }

  @Get('popular')
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Popular products retrieved successfully',
  })
  async getPopularProducts(
    @Query() query: PopularQueryDto,
  ): Promise<ResponseDto> {
    const products = await this.productService.getPopularProducts(query);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Popular products retrieved successfully',
      products,
    );
  }

  @Get('recently-viewed')
  @UseGuards(AuthGuard)
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Recently viewed products retrieved successfully',
  })
  async getRecentlyViewedProducts(
    @Req() req: Request,
    @Query() query: PaginationDto,
  ): Promise<ResponseDto> {
    console.log('req.user?.id', req.user?.id);

    const products = await this.productService.getRecentlyViewedProducts(
      req.user?.id,
      query.limit,
    );
    return formatResponse(
      true,
      HttpStatus.OK,
      'Recently viewed products retrieved successfully',
      products,
    );
  }

  @Get('recommended')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Recommended products retrieved successfully',
  })
  async getRecommendedProducts(
    @Query() query: PaginationDto,
  ): Promise<ResponseDto> {
    const products = await this.productService.getRecommendedProducts(query);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Recommended products retrieved successfully',
      products,
    );
  }

  @Get(':id')
  @UseGuards(OptionalAuthGuard)
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Product retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found',
  })
  async getProductById(
    @Param('id') id: string,
    @Req() req: Request,
  ): Promise<ResponseDto> {
    const product = await this.productService.getProductById(id, req.user?.id);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Product retrieved successfully',
      product,
    );
  }

  @Get('category/:id')
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Category products retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Category not found',
  })
  async getCategoryProducts(
    @Param('id') id: string,
    @Query() query: CategoryProductsQueryDto,
  ): Promise<ResponseDto> {
    const { page, limit, ...filters } = query;
    const products = await this.productService.getCategoryProducts(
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
