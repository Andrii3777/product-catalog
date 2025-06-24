import {
  IsNotEmpty,
  IsString,
  IsUUID,
  ArrayNotEmpty,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty({
    description: 'Array of cart item IDs to order',
    example: [
      '123e4567-e89b-12d3-a456-426614174000',
      '123e4567-e89b-12d3-a456-426614174002',
    ],
    type: [String],
  })
  @IsNotEmpty()
  @ArrayNotEmpty({ message: 'At least one cart item ID must be provided' })
  @IsUUID('all', {
    each: true,
    message: 'Each cart item ID must be a valid UUID',
  })
  cartItemIds: string[];

  @ApiProperty({
    description: 'Delivery address',
    example: '123 Main St, New York, NY',
  })
  @IsNotEmpty()
  @IsString()
  deliveryAddress: string;

  @ApiProperty({
    description: 'Contact phone number',
    example: '+1234567890',
    pattern: '^\\+[1-9]\\d{1,14}$',
  })
  @IsNotEmpty()
  @IsString()
  @Matches(/^\+[1-9]\d{7,14}$/, {
    message: 'Phone number must be in E.164 format (e.g., +1234567890)',
  })
  contactPhone: string;
}
