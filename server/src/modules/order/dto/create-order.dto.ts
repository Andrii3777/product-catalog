import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty({
    description: 'ID of the cart item to order',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  cartItemId: string;

  @ApiProperty({
    description: 'Delivery address',
    example: '123 Main St, New York, NY',
  })
  @IsNotEmpty()
  @IsString()
  deliveryAddress: string;

  @ApiProperty({ description: 'Contact phone number', example: '+1234567890' })
  @IsNotEmpty()
  @IsString()
  contactPhone: string;
}
