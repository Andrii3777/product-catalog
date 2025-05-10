import {
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUUID,
  Min,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProductDto {
  @ApiProperty({
    description: 'Title of the product',
    example: 'Laptop',
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  title?: string;

  @ApiProperty({
    description: 'Description of the product',
    example: 'A high-performance laptop',
    required: false,
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Price of the product',
    example: 999.99,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiProperty({
    description: 'Category ID',
    example: 'uuid-of-category',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;
}
