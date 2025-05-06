import { IsOptional, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class PaginationDto {
  @ApiProperty({
    required: false,
    default: 1,
    description: 'Page number',
  })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  page: number = 1;

  @ApiProperty({
    required: false,
    default: 10,
    description: 'Items per page',
  })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  limit: number = 10;
}
