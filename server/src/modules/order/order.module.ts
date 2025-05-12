import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { Order, OrderItem } from './entities/order.entity';
import { Product } from '../product/entities/product.entity';
import { User } from '../user/entities/user.entity';
import { AuthModule } from '../auth/auth.module';
import { CartItem } from '../cart/entities/cart.entity';
import { AdminOrderController } from './admin-order.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, Product, User, CartItem]),
    AuthModule,
  ],
  controllers: [OrderController, AdminOrderController],
  providers: [OrderService],
})
export class OrderModule {}
