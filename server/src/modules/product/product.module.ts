import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '../category/entities/category.entity';
import { Product } from './entities/product.entity';
import { ViewedProduct } from './entities/product.entity';
import { AuthModule } from '../auth/auth.module';
import { AdminProductController } from './admin-product.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Category, Product, ViewedProduct]),
    AuthModule,
  ],
  controllers: [ProductController, AdminProductController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
