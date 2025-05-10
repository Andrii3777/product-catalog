import { IsNotEmpty, IsString, IsUUID, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ description: 'Name of the category', example: 'Electronics' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Parent category ID',
    example: 'uuid-of-parent-category',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}
