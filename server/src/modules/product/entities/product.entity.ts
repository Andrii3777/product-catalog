import { Category } from '../../category/entities/category.entity';
import { Image } from '../../image/entities/image.entity';
import { CartItem } from '../../cart/entities/cart.entity';
import { OrderItem } from '../../order/entities/order.entity';
import { Feedback } from '../../feedback/entities/feedback.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  OneToMany,
  JoinColumn,
  ManyToOne,
  Unique,
} from 'typeorm';
import { User } from 'src/modules/user/entities/user.entity';
import { IsNotEmpty, Min } from 'class-validator';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  @IsNotEmpty()
  title: string;

  @Column({ type: 'text', nullable: true })
  @IsNotEmpty()
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'int', default: 0 })
  @Min(0)
  views: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToMany(() => Category, (category) => category.products)
  categories: Category[];

  @OneToMany(() => Image, (image) => image.product)
  images: Image[];

  @OneToMany(() => RecommendedProduct, (recommended) => recommended.product)
  recommended: RecommendedProduct[];

  @OneToMany(() => ViewedProduct, (viewed) => viewed.product)
  viewedBy: ViewedProduct[];

  @OneToMany(() => CartItem, (cartItem) => cartItem.product)
  cartItems: CartItem[];

  @OneToMany(() => OrderItem, (orderItem) => orderItem.product)
  orderItems: OrderItem[];

  @OneToMany(() => Feedback, (feedback) => feedback.product)
  feedbacks: Feedback[];
}

@Entity('recommended_products')
export class RecommendedProduct {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Product, (product) => product.recommended, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;
}

@Entity('viewed_products')
@Unique(['user', 'product'])
export class ViewedProduct {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.viewedProducts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Product, (product) => product.viewedBy, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ name: 'viewed_at', default: () => 'CURRENT_TIMESTAMP' })
  viewedAt: Date;
}
