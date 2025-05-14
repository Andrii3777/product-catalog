import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Image } from './entities/image.entity';
import { Product } from '../product/entities/product.entity';
import { ImageService } from './image.service';
import { ImageController } from './image.controller';
import { MulterModule } from '@nestjs/platform-express';
import { AdminImageController } from './admin-image.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Image, Product]),
    MulterModule.register({
      dest: './uploads/temp', // Temporary storage for uploaded files
    }),
  ],
  controllers: [ImageController, AdminImageController],
  providers: [ImageService],
})
export class ImageModule {}
