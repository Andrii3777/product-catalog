import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Image } from './entities/image.entity';
import { Product } from '../product/entities/product.entity';

@Injectable()
export class ImageService {
  constructor(
    @InjectRepository(Image) private imageRepo: Repository<Image>,
    @InjectRepository(Product) private productRepo: Repository<Product>,
  ) {}

  async findAll(): Promise<Image[]> {
    return this.imageRepo.find();
  }
}
