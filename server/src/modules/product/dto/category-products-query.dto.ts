import {
  IsOptional,
  IsNumber,
  IsString,
  IsIn,
  Min,
  Validate,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../utils/dto/pagination.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsValidPriceRange } from '../../utils/validators/price-range.validator';

export class CategoryProductsQueryDto extends PaginationDto {
  @ApiProperty({
    required: false,
    description: 'Minimum price filter',
    minimum: 0,
    example: 10,
  })
  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'Minimum price cannot be negative' })
  @Type(() => Number)
  @Validate(IsValidPriceRange)
  minPrice?: number;

  @ApiProperty({
    required: false,
    description: 'Maximum price filter',
    minimum: 0,
    example: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'Maximum price cannot be negative' })
  @Type(() => Number)
  @Validate(IsValidPriceRange)
  maxPrice?: number;

  @ApiProperty({
    required: false,
    enum: ['price', 'title', 'createdAt'],
    description: 'Field to sort by',
  })
  @IsOptional()
  @IsString()
  @IsIn(['price', 'title', 'createdAt'])
  sortBy?: 'price' | 'title' | 'createdAt';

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
