import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order.entity';
import { CartItem } from '../cart/entities/cart.entity';
import { User } from '../user/entities/user.entity';
import { CreateOrderDto } from './dto/create-order.dto';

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

  /**
   * Creates a new order for a single cart item
   * @param userId - ID of the user placing the order
   * @param dto - Order creation data
   * @returns The created order
   */
  async createOrderFromCartItem(userId: string, dto: CreateOrderDto) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Get specific cart item
    const cartItem = await this.cartRepository.findOne({
      where: { id: dto.cartItemId, user: { id: userId } },
      relations: ['product'],
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    // Create new order
    const order = this.orderRepository.create({
      deliveryAddress: dto.deliveryAddress,
      contactPhone: dto.contactPhone,
      status: 'pending',
      user,
    });

    const itemTotal = cartItem.product.price * cartItem.quantity;
    const orderItem = this.orderItemRepository.create({
      productTitle: cartItem.product.title,
      productPrice: cartItem.product.price,
      quantity: cartItem.quantity,
      totalPrice: itemTotal,
      product: cartItem.product,
      order,
    });

    // Save order and item in transaction
    const savedOrder = await this.orderRepository.save(order);
    // Ensure orderItem has a reference to the saved order
    orderItem.order = savedOrder;
    await this.orderItemRepository.save(orderItem);
    await this.cartRepository.remove(cartItem);

    return savedOrder;
  }

  /**
   * Gets order details by ID (only for the authenticated user)
   * @param userId - ID of the authenticated user
   * @param orderId - ID of the order to retrieve
   * @returns The requested order with items
   */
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

  /**
   * Gets all orders for the authenticated user
   * @param userId - ID of the authenticated user
   * @returns Array of user's orders
   */
  async getUserOrders(userId: string) {
    return this.orderRepository.find({
      where: { user: { id: userId } },
      relations: ['items'],
      order: { createdAt: 'DESC' },
    });
  }
}
