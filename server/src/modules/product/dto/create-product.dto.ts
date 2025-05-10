import {
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUUID,
  Min,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ description: 'Title of the product', example: 'Laptop' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Description of the product',
    example: 'A high-performance laptop',
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ description: 'Price of the product', example: 999.99 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({
    description: 'Category ID',
    example: 'uuid-of-category',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;
}
