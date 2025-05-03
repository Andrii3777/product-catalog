import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PostgresConnectionService } from './postgres-connection.service';
import { User } from 'src/modules/user/entities/user.entity';
import { RefreshToken } from 'src/modules/auth/entities/refresh-token.entity';
import { CartItem } from 'src/modules/cart/entities/cart.entity';
import {
  Product,
  RecommendedProduct,
  ViewedProduct,
} from 'src/modules/product/entities/product.entity';
import { Category } from 'src/modules/category/entities/category.entity';
import { Order, OrderItem } from 'src/modules/order/entities/order.entity';
import { Feedback } from 'src/modules/feedback/entities/feedback.entity';
import { Image } from 'src/modules/image/entities/image.entity';
import { join } from 'path';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.getOrThrow<string>('postgres.host'),
        port: configService.getOrThrow<number>('postgres.port'),
        username: configService.getOrThrow<string>('postgres.username'),
        password: configService.getOrThrow<string>('postgres.password'),
        database: configService.getOrThrow<string>('postgres.database'),
        autoLoadEntities: true,
        synchronize: true, // Set to false in production
        entities: [
          join(__dirname, '../../modules/**/entities/*.entity{.ts,.js}'),
        ],
        migrations: ['dist/database/migrations/*.js'],
        migrationsTableName: 'migrations',
        migrationsRun: false,
        cli: {
          migrationsDir: 'src/database/migrations',
        },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [PostgresConnectionService],
})
export class PostgresModule {}
