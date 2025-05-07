import {
  IsNotEmpty,
  IsUUID,
  Min,
  Max,
  IsInt,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFeedbackDto {
  @ApiProperty({
    description: 'Product ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  productId: string;

  @ApiProperty({
    description: 'Rating (1-5)',
    minimum: 1,
    maximum: 5,
    required: false,
    example: 5,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @ApiProperty({
    description: 'Feedback message',
    example: 'Great product! Highly recommended.',
  })
  @IsNotEmpty()
  message: string;
}
