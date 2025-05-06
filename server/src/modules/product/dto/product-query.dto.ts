import { IsString, IsIn, IsOptional } from 'class-validator';
import { PaginationDto } from '../../utils/dto/pagination.dto';
import { ApiProperty } from '@nestjs/swagger';

export class SearchQueryDto extends PaginationDto {
  @ApiProperty({ description: 'Search query' })
  @IsString()
  query: string;
}

export class PopularQueryDto extends PaginationDto {
  @ApiProperty({
    required: false,
    enum: ['week', 'month', 'year', 'all'],
    default: 'month',
    description: 'Time period for popular products',
  })
  @IsOptional()
  @IsIn(['week', 'month', 'year', 'all'])
  period?: 'week' | 'month' | 'year' | 'all' = 'month';
}
