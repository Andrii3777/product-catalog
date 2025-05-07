import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  UseGuards,
  Req,
  HttpStatus,
  Param,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemsDto } from './dto/update-cart-item.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { ApiBody, ApiCookieAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { ResponseDto, formatResponse } from '../../utils/response.util';

@ApiTags('Cart')
@ApiCookieAuth()
@UseGuards(AuthGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Cart retrieved successfully',
  })
  async getCart(@Req() req: Request): Promise<ResponseDto> {
    const cart = await this.cartService.getCart(req.user.id);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Cart retrieved successfully',
      cart,
    );
  }

  @Post('add')
  @ApiBody({ type: AddToCartDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Item added to cart successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found',
  })
  async addItem(
    @Req() req: Request,
    @Body() dto: AddToCartDto,
  ): Promise<ResponseDto> {
    const item = await this.cartService.addItem(req.user.id, dto);
    return formatResponse(
      true,
      HttpStatus.CREATED,
      'Item added to cart successfully',
      item,
    );
  }

  @Post('update')
  @ApiBody({ type: UpdateCartItemsDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Cart items updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  async updateItems(
    @Req() req: Request,
    @Body() dto: UpdateCartItemsDto,
  ): Promise<ResponseDto> {
    const results = await this.cartService.updateItems(req.user.id, dto);

    const hasFailures = results.some((result) => !result.success);

    return formatResponse(
      !hasFailures,
      hasFailures ? 207 : HttpStatus.OK,
      hasFailures
        ? 'Some items were not updated'
        : 'All items updated successfully',
      results,
    );
  }

  @Delete('remove/:productId')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Item removed from cart successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Cart item not found',
  })
  async removeItem(
    @Req() req: Request,
    @Param('productId') productId: string,
  ): Promise<ResponseDto> {
    const result = await this.cartService.removeItem(req.user.id, productId);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Item removed from cart successfully',
      result,
    );
  }

  @Delete('clear')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Cart cleared successfully',
  })
  async clearCart(@Req() req: Request): Promise<ResponseDto> {
    const result = await this.cartService.clear(req.user.id);
    return formatResponse(
      true,
      HttpStatus.OK,
      'Cart cleared successfully',
      result,
    );
  }
}
