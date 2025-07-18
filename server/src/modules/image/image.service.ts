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
    return this.imageRepo.manager.transaction(async (manager) => {
      const product = await manager.findOne(Product, {
        where: { id: productId },
      });
      if (!product) throw new NotFoundException('Product not found');

      await fs.mkdir(ORIGINALS_DIR, { recursive: true });
      await fs.mkdir(PREVIEWS_DIR, { recursive: true });

      const savedImages: Image[] = [];
      const tempFilesToDelete: string[] = [];
      const processedFilesToDelete: string[] = [];

      try {
        for (const file of files) {
          tempFilesToDelete.push(file.path);
          const id = uuidv4();
          const originalName = `${id}.webp`;
          const previewName = `${id}-preview.webp`;

          const originalPath = path.join(ORIGINALS_DIR, originalName);
          const previewPath = path.join(PREVIEWS_DIR, previewName);

          const buffer = await fs.readFile(file.path);

          try {
            // Process and save images
            await Promise.all([
              sharp(buffer)
                .toFormat('webp', { quality: 80 })
                .toFile(originalPath),
              sharp(buffer)
                .resize(300, 300, { fit: 'cover', position: 'center' })
                .toFormat('webp', { quality: 80 })
                .toFile(previewPath),
            ]);

            processedFilesToDelete.push(originalPath, previewPath);

            const { size } = await fs.stat(originalPath);

            const image = manager.create(Image, {
              id,
              originalPath: originalName,
              previewPath: previewName,
              fileSize: size,
              product,
            });

            const saved = await manager.save(image);
            savedImages.push(saved);

            // Remove from delete list if successfully saved
            processedFilesToDelete.splice(
              processedFilesToDelete.indexOf(originalPath),
              1,
            );
            processedFilesToDelete.splice(
              processedFilesToDelete.indexOf(previewPath),
              1,
            );
          } catch (err) {
            console.error('Image processing failed:', err);
            throw new BadRequestException('Image processing failed');
          }
        }

        return savedImages;
      } catch (error) {
        // Cleanup processed files if error occurred
        await Promise.all(
          processedFilesToDelete.map((file) => fs.unlink(file).catch(() => {})),
        );
        throw error;
      } finally {
        // Cleanup temp files in any case
        await Promise.all(
          tempFilesToDelete.map((file) => fs.unlink(file).catch(() => {})),
        );
      }
    });
  }
}
