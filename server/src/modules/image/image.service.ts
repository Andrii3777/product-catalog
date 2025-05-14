import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Image } from './entities/image.entity';
import { Product } from '../product/entities/product.entity';
import * as sharp from 'sharp';
import * as fs from 'fs/promises';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
const ORIGINALS_DIR = path.join(UPLOADS_DIR, 'originals');
const PREVIEWS_DIR = path.join(UPLOADS_DIR, 'previews');

@Injectable()
export class ImageService {
  constructor(
    @InjectRepository(Image) private imageRepo: Repository<Image>,
    @InjectRepository(Product) private productRepo: Repository<Product>,
  ) {}

  async findAll(): Promise<Image[]> {
    return this.imageRepo.find();
  }

  async processAndSaveImages(
    files: Express.Multer.File[],
    productId: string,
  ): Promise<Image[]> {
    const product = await this.productRepo.findOne({
      where: { id: productId },
    });
    if (!product) throw new NotFoundException('Product not found');

    await fs.mkdir(ORIGINALS_DIR, { recursive: true });
    await fs.mkdir(PREVIEWS_DIR, { recursive: true });

    const savedImages: Image[] = [];

    for (const file of files) {
      const id = uuidv4();
      const originalName = `${id}.webp`;
      const previewName = `${id}-preview.webp`;

      const originalPath = path.join(ORIGINALS_DIR, originalName);
      const previewPath = path.join(PREVIEWS_DIR, previewName);

      const buffer = await fs.readFile(file.path); // Read tmp file

      try {
        // Save original
        await sharp(buffer)
          .toFormat('webp', { quality: 80 })
          .toFile(originalPath);

        // Save preview
        await sharp(buffer)
          .resize(300, 300, { fit: 'cover', position: 'center' })
          .toFormat('webp', { quality: 80 })
          .toFile(previewPath);

        const { size } = await fs.stat(originalPath);

        const image = this.imageRepo.create({
          id,
          originalPath: originalName,
          previewPath: previewName,
          fileSize: size,
          product,
        });

        const saved = await this.imageRepo.save(image);
        savedImages.push(saved);
      } catch (err) {
        console.error('Image processing failed:', err);
        await fs.unlink(file.path).catch(() => {});
        await fs.unlink(originalPath).catch(() => {});
        await fs.unlink(previewPath).catch(() => {});
        throw new BadRequestException('Image processing failed');
      } finally {
        await fs.unlink(file.path).catch(() => {}); // delete tmp file
      }
    }

    return savedImages;
  }
}
