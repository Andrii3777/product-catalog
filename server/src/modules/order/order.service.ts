import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order.entity';
import { CartItem } from '../cart/entities/cart.entity';
import { User } from '../user/entities/user.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderStatus } from './entities/order-status.enum';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    @InjectRepository(CartItem)
    private readonly cartRepository: Repository<CartItem>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createOrder(userId: string, dto: CreateOrderDto) {
    return this.orderRepository.manager.transaction(async (manager) => {
      const user = await manager.findOne(User, { where: { id: userId } });
      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Get all cart items by their IDs
      const cartItems = await manager.find(CartItem, {
        where: { id: In(dto.cartItemIds), user: { id: userId } },
        relations: ['product'],
      });

      // Check if all requested cart items were found
      if (cartItems.length !== dto.cartItemIds.length) {
        throw new NotFoundException('One or more cart items not found');
      }

      // Create new order
      const order = manager.create(Order, {
        deliveryAddress: dto.deliveryAddress,
        contactPhone: dto.contactPhone,
        status: OrderStatus.PENDING,
        user,
      });

      // Save the order first to get its ID
      const savedOrder = await manager.save(order);

      // Create order items for each cart item
      const orderItems = cartItems.map((cartItem) => {
        const itemTotal = cartItem.product.price * cartItem.quantity;
        return manager.create(OrderItem, {
          productTitle: cartItem.product.title,
          productPrice: cartItem.product.price,
          quantity: cartItem.quantity,
          totalPrice: itemTotal,
          product: cartItem.product,
          order: savedOrder,
        });
      });

      // Save all order items
      await manager.save(orderItems);

      // Remove all cart items
      await manager.remove(CartItem, cartItems);

      return savedOrder;
    });
  }

  async getOrderById(userId: string, orderId: string) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId, user: { id: userId } },
      relations: ['items', 'items.product'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async getUserOrders(userId: string) {
    return this.orderRepository.find({
      where: { user: { id: userId } },
      relations: ['items', 'items.product.images'],
      order: { createdAt: 'DESC' },
    });
  }

  async getAllOrders(): Promise<Order[]> {
    return this.orderRepository.find({
      relations: ['user', 'items', 'items.product', 'items.product.images'],
      order: { createdAt: 'DESC' },
    });
  }

  async getOrderByIdForAdmin(orderId: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['user', 'items', 'items.product'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
  ): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    order.status = status;
    return this.orderRepository.save(order);
  }
}
