import {
  IsNotEmpty,
  IsUUID,
  Min,
  ValidateNested,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class UpdateCartItemDto {
  @ApiProperty({
    description: 'Product ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  productId: string;

  @ApiProperty({
    description: 'New quantity of the product',
    minimum: 1,
  })
  @IsNotEmpty()
  @Min(1)
  quantity: number;
}

export class UpdateCartItemsDto {
  @ApiProperty({
    type: [UpdateCartItemDto],
    description: 'Array of cart items to update',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateCartItemDto)
  items: UpdateCartItemDto[];
}
