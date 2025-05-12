import { IsEnum, IsNotEmpty } from 'class-validator';
import { OrderStatus } from '../entities/order-status.enum';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateOrderStatusDto {
  @IsNotEmpty()
  @IsEnum(OrderStatus, {
    message:
      'Status must be one of: pending, paid, shipped, delivered, cancelled',
  })
  @ApiProperty({
    example: OrderStatus.DELIVERED,
    description: 'The new status of the order',
    enum: OrderStatus,
  })
  status: OrderStatus;
}
