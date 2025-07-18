import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from './entities/cart.entity';
import { Product } from '../product/entities/product.entity';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemsDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartRepository: Repository<CartItem>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async getCart(userId: string) {
    return this.cartRepository.find({
      where: { user: { id: userId } },
      relations: ['product', 'product.images'],
    });
  }

  async addItem(userId: string, dto: AddToCartDto) {
    return this.cartRepository.manager.transaction(async (manager) => {
      const product = await manager.findOne(Product, {
        where: { id: dto.productId },
      });

      if (!product) {
        throw new NotFoundException('Product not found');
      }

      const existingItem = await manager.findOne(CartItem, {
        where: {
          user: { id: userId },
          product: { id: dto.productId },
        },
      });

      if (existingItem) {
        existingItem.quantity += dto.quantity;
        return manager.save(existingItem);
      }

      const newItem = manager.create(CartItem, {
        quantity: dto.quantity,
        user: { id: userId },
        product: { id: dto.productId },
      });

      return manager.save(newItem);
    });
  }

  async updateItems(userId: string, dto: UpdateCartItemsDto) {
    return this.cartRepository.manager.transaction(async (manager) => {
      const results = [];

      for (const itemDto of dto.items) {
        const item = await manager.findOne(CartItem, {
          where: {
            user: { id: userId },
            product: { id: itemDto.productId },
          },
          relations: ['product'],
        });

        if (!item) {
          results.push({
            productId: itemDto.productId,
            success: false,
            message: 'Cart item not found',
          });
          continue;
        }

        item.quantity = itemDto.quantity;
        await manager.save(item);
        results.push({
          productId: itemDto.productId,
          success: true,
          message: 'Cart item updated successfully',
        });
      }

      return results;
    });
  }

  async removeItem(userId: string, productId: string) {
    return this.cartRepository.manager.transaction(async (manager) => {
      const item = await manager.findOne(CartItem, {
        where: {
          user: { id: userId },
          product: { id: productId },
        },
      });

      if (!item) {
        throw new NotFoundException('Cart item not found');
      }

      await manager.remove(item);
      return { message: 'Item removed from cart' };
    });
  }

  async clear(userId: string) {
    await this.cartRepository.delete({ user: { id: userId } });
    return { message: 'Cart cleared' };
  }
}
