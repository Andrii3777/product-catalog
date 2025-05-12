import {
  Controller,
  Get,
  Param,
  Patch,
  Body,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { ApiTags, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ResponseDto, formatResponse } from '../../utils/response.util';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@ApiTags('Admin Orders')
@UseGuards(AuthGuard, AdminGuard)
@Controller('admin/orders')
export class AdminOrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of all orders retrieved successfully',
  })
  async getAllOrders(): Promise<ResponseDto> {
    const orders = await this.orderService.getAllOrders();
    return formatResponse(
      true,
      HttpStatus.OK,
      'List of all orders retrieved successfully',
      orders,
    );
  }

  @Get(':id')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Order details retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Order not found',
  })
  async getOrderById(@Param('id') id: string): Promise<ResponseDto> {
    const order = await this.orderService.getOrderByIdForAdmin(id);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Order details retrieved successfully',
      order,
    );
  }

  @Patch(':id/status')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Order status updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Order not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid status value',
  })
  async updateOrderStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ): Promise<ResponseDto> {
    const order = await this.orderService.updateOrderStatus(id, dto.status);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Order status updated successfully',
      order,
    );
  }
}
