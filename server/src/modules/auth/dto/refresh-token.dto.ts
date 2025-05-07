import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({
    example: 'refresh-token-string',
    description: 'Refresh token from cookies',
  })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}
