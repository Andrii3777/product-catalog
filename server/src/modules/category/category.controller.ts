import { Controller, Get, HttpStatus, Post } from '@nestjs/common';
import { CategoryService } from './category.service';
import { ResponseDto, formatResponse } from '../../utils/response.util';
import { ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Categories')
@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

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

  @Post('/rebuild-tree-structure')
  async rebuildTreeStructure(): Promise<void> {
    await this.categoryService.rebuildTreeStructure();
  }
}
