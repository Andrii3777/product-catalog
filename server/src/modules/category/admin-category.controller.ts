import {
  Controller,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Get,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  UseGuards,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { ApiTags, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ResponseDto, formatResponse } from '../../utils/response.util';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@ApiTags('Admin Categories')
@Controller('admin/categories')
@UseGuards(AuthGuard, AdminGuard)
export class AdminCategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Category created successfully',
  })
  async createCategory(
    @Body() createCategoryDto: CreateCategoryDto,
  ): Promise<ResponseDto> {
    const category =
      await this.categoryService.createCategory(createCategoryDto);
    return formatResponse(
      true,
      HttpStatus.CREATED,
      'Category created successfully',
      category,
    );
  }

  @Patch(':id')
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Category updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Category not found',
  })
  async updateCategory(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ): Promise<ResponseDto> {
    const category = await this.categoryService.updateCategory(
      id,
      updateCategoryDto,
    );
    return formatResponse(
      true,
      HttpStatus.OK,
      'Category updated successfully',
      category,
    );
  }

  @Delete(':id')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Category deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Category not found',
  })
  async deleteCategory(@Param('id') id: string): Promise<ResponseDto> {
    await this.categoryService.deleteCategory(id);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Category deleted successfully',
      null,
    );
  }

  @Get()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Categories tree retrieved successfully',
  })
  async getCategoriesTree(): Promise<ResponseDto> {
    const categories = await this.categoryService.getCategoriesTree();
    return formatResponse(
      true,
      HttpStatus.OK,
      'Categories tree retrieved successfully',
      categories,
    );
  }

  @Get('flat')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Flat categories list retrieved successfully',
  })
  async getFlatCategories(): Promise<ResponseDto> {
    const categories = await this.categoryService.getFlatCategories();
    return formatResponse(
      true,
      HttpStatus.OK,
      'Flat categories list retrieved successfully',
      categories,
    );
  }
}
