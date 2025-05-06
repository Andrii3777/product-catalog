import { IsOptional, IsNumber, IsString, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../utils/dto/pagination.dto';
import { ApiProperty } from '@nestjs/swagger';

export class CategoryProductsQueryDto extends PaginationDto {
  @ApiProperty({ required: false, description: 'Minimum price filter' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  minPrice?: number;

  @ApiProperty({ required: false, description: 'Maximum price filter' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  maxPrice?: number;

  @ApiProperty({
    required: false,
    enum: ['price', 'name', 'createdAt'],
    description: 'Field to sort by',
  })
  @IsOptional()
  @IsString()
  @IsIn(['price', 'name', 'createdAt'])
  sortBy?: 'price' | 'name' | 'createdAt';

  @ApiProperty({
    required: false,
    enum: ['ASC', 'DESC'],
    description: 'Sort order',
  })
  @IsOptional()
  @IsString()
  @IsIn(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC';
}

export type CategoryProductsFilters = Omit<
  CategoryProductsQueryDto,
  keyof PaginationDto
>;
