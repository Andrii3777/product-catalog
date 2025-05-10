import {
  Controller,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Get,
  Query,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ResponseDto, formatResponse } from '../../utils/response.util';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationDto } from '../utils/dto/pagination.dto';

@ApiTags('Admin Products')
@Controller('admin/products')
@UseGuards(AuthGuard, AdminGuard)
export class AdminProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Product created successfully',
  })
  async createProduct(
    @Body() createProductDto: CreateProductDto,
  ): Promise<ResponseDto> {
    const product = await this.productService.createProduct(createProductDto);
    return formatResponse(
      true,
      HttpStatus.CREATED,
      'Product created successfully',
      product,
    );
  }

  @Patch(':id')
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Product updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found',
  })
  async updateProduct(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
  ): Promise<ResponseDto> {
    const product = await this.productService.updateProduct(
      id,
      updateProductDto,
    );
    return formatResponse(
      true,
      HttpStatus.OK,
      'Product updated successfully',
      product,
    );
  }

  @Delete(':id')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Product deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found',
  })
  async deleteProduct(@Param('id') id: string): Promise<ResponseDto> {
    await this.productService.deleteProduct(id);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Product deleted successfully',
      null,
    );
  }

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

  @Post(':id/recommend')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Product added to recommended successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found',
  })
  async addToRecommended(@Param('id') id: string): Promise<ResponseDto> {
    const product = await this.productService.addToRecommended(id);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Product added to recommended successfully',
      product,
    );
  }

  @Delete(':id/recommend')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Product removed from recommended successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found',
  })
  async removeFromRecommended(@Param('id') id: string): Promise<ResponseDto> {
    const product = await this.productService.removeFromRecommended(id);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Product removed from recommended successfully',
      product,
    );
  }
}
