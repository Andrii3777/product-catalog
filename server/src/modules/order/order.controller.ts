import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  Req,
  HttpStatus,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { ApiBearerAuth, ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { ResponseDto, formatResponse } from '../../utils/response.util';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @ApiBody({ type: CreateOrderDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Order created successfully from cart item',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User or cart item not found',
  })
  async createOrder(
    @Req() req: Request,
    @Body() dto: CreateOrderDto,
  ): Promise<ResponseDto> {
    const order = await this.orderService.createOrderFromCartItem(
      req.user.id,
      dto,
    );
    return formatResponse(
      true,
      HttpStatus.CREATED,
      'Order created successfully from cart item',
      order,
    );
  }

  /**
   * Gets order details by ID
   * @param req - Request object with authenticated user
   * @param id - Order ID
   * @returns The requested order details
   */
  @Get(':id')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Order details retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Order not found',
  })
  async getOrder(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<ResponseDto> {
    const order = await this.orderService.getOrderById(req.user.id, id);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Order details retrieved successfully',
      order,
    );
  }

  /**
   * Gets all orders for the authenticated user
   * @param req - Request object with authenticated user
   * @returns Array of user's orders
   */
  @Get()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User orders retrieved successfully',
  })
  async getUserOrders(@Req() req: Request): Promise<ResponseDto> {
    const orders = await this.orderService.getUserOrders(req.user.id);
    return formatResponse(
      true,
      HttpStatus.OK,
      'User orders retrieved successfully',
      orders,
    );
  }
}
