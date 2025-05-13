import { DeepPartial, QueryRunner, Repository, TreeRepository } from 'typeorm';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import { Category } from 'src/modules/category/entities/category.entity';
import { Feedback } from 'src/modules/feedback/entities/feedback.entity';
import { Product } from 'src/modules/product/entities/product.entity';
import { User } from 'src/modules/user/entities/user.entity';
import { Image } from 'src/modules/image/entities/image.entity';
import * as sharp from 'sharp';
import * as fs from 'fs/promises';
import * as path from 'path';
import { BadRequestException } from '@nestjs/common';

interface ProductInterface {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  reviews: Review[];
}

interface Review {
  reviewerEmail: string;
  reviewerName: string;
  rating: number;
  comment: string;
  date: string;
}

// Configuration constants for image processing
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const PREVIEW_DIMENSIONS = { width: 300, height: 300 };
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
const ORIGINALS_DIR = path.join(UPLOADS_DIR, 'originals');
const PREVIEWS_DIR = path.join(UPLOADS_DIR, 'previews');

export async function seedDatabase(queryRunner: QueryRunner): Promise<void> {
  try {
    // Get repositories
    const userRepository = queryRunner.manager.getRepository(User);
    const categoryRepository = queryRunner.manager.getTreeRepository(Category);
    const productRepository = queryRunner.manager.getRepository(Product);
    const imageRepository = queryRunner.manager.getRepository(Image);
    const feedbackRepository = queryRunner.manager.getRepository(Feedback);

    // 1. Get products data
    const products = await fetchProductsData();

    // 2. Create users from reviews
    const usersMap = await seedUsersFromReviews(userRepository, products);

    // 3. Create categories with Nested Set
    const categoriesMap = await seedCategories(categoryRepository, products);

    // 4. Create products and relations
    const productsMap = await seedProductsAndRelations(
      queryRunner,
      productRepository,
      imageRepository,
      categoryRepository,
      products,
      categoriesMap,
    );

    // 5. Create feedback
    await seedFeedback(feedbackRepository, products, productsMap, usersMap);
  } catch (error) {
    console.error('Seed failed:', error);
    throw error;
  }
}

async function fetchProductsData(): Promise<ProductInterface[]> {
  const response = await axios.get('https://dummyjson.com/products?limit=100');
  if (!response.data?.products) {
    throw new Error('Invalid products data structure');
  }
  return response.data.products;
}

async function seedUsersFromReviews(
  userRepository: Repository<User>,
  products: ProductInterface[],
): Promise<Map<string, string>> {
  const usersMap = new Map<string, string>();
  const allReviews = products.flatMap((p) => p.reviews || []);
  const uniqueEmails = [...new Set(allReviews.map((r) => r.reviewerEmail))];

  for (const email of uniqueEmails) {
    const review = allReviews.find((r) => r.reviewerEmail === email);
    if (!review) continue;

    const user = userRepository.create({
      id: uuidv4(),
      name: review.reviewerName,
      email: email,
      passwordHash: await bcrypt.hash('password123', 10),
    });

    await userRepository.save(user);
    usersMap.set(email, user.id);
  }

  return usersMap;
}

async function seedCategories(
  categoryRepository: TreeRepository<Category>,
  products: ProductInterface[],
): Promise<Map<string, string>> {
  const categoriesMap = new Map<string, string>();
  const uniqueCategories = [...new Set(products.map((p) => p.category))].filter(
    Boolean,
  );

  // Create one root category
  const rootCategory = categoryRepository.create({
    id: uuidv4(),
    name: 'Root Category',
    parent: null,
  });
  await categoryRepository.save(rootCategory);

  // Create all other categories as children of root
  for (const categoryName of uniqueCategories) {
    const category = categoryRepository.create({
      id: uuidv4(),
      name: categoryName,
      parent: rootCategory,
    });

    await categoryRepository.save(category);
    categoriesMap.set(categoryName, category.id);
  }

  return categoriesMap;
}

async function ensureDirectories() {
  await Promise.all([
    fs.mkdir(ORIGINALS_DIR, { recursive: true }),
    fs.mkdir(PREVIEWS_DIR, { recursive: true }),
  ]);
}

async function processProductImages(
  queryRunner: QueryRunner,
  imageUrls: string[],
  product: Product,
  imageRepository: Repository<Image>,
): Promise<Image[]> {
  if (!imageUrls?.length) {
    throw new BadRequestException(
      'At least one image is required for a product',
    );
  }

  await ensureDirectories();
  const savedImages: Image[] = [];

  for (const imageUrl of imageUrls) {
    const imageId = uuidv4();
    const originalFilename = `${imageId}.webp`;
    const previewFilename = `${imageId}-preview.webp`;
    const originalPath = path.join(ORIGINALS_DIR, originalFilename);
    const previewPath = path.join(PREVIEWS_DIR, previewFilename);

    try {
      // Validate URL
      if (!/^https?:\/\/[^\s$.?#].[^\s]*$/.test(imageUrl)) {
        throw new BadRequestException(`Invalid image URL: ${imageUrl}`);
      }

      // Download image
      const response = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
        headers: { Accept: 'image/*' },
      });

      // Validate MIME type
      const contentType = response.headers['content-type'];
      if (!ALLOWED_MIME_TYPES.includes(contentType)) {
        throw new BadRequestException(
          `Unsupported image type: ${contentType}. Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}`,
        );
      }

      // Validate file size
      const buffer = Buffer.from(response.data);
      if (buffer.byteLength > MAX_FILE_SIZE) {
        throw new BadRequestException(
          `Image size exceeds limit: ${buffer.byteLength} bytes. Max allowed: ${MAX_FILE_SIZE} bytes`,
        );
      }

      // Save original image as WebP
      await sharp(buffer)
        .toFormat('webp', { quality: 80 })
        .toFile(originalPath);

      // Create and save preview
      await sharp(buffer)
        .resize(PREVIEW_DIMENSIONS.width, PREVIEW_DIMENSIONS.height, {
          fit: 'cover',
          position: 'center',
        })
        .toFormat('webp', { quality: 80 })
        .toFile(previewPath);

      // Verify file sizes
      const [originalStats, previewStats] = await Promise.all([
        fs.stat(originalPath),
        fs.stat(previewPath),
      ]);

      // Create Image entity
      const image = imageRepository.create({
        id: imageId,
        originalPath: originalFilename,
        previewPath: previewFilename,
        fileSize: originalStats.size,
        product,
      });

      // Save image using queryRunner for transaction safety
      const savedImage = await queryRunner.manager.save(image);
      savedImages.push(savedImage);
    } catch (error) {
      // Clean up files on error
      await Promise.all([
        fs.unlink(originalPath).catch(() => {}),
        fs.unlink(previewPath).catch(() => {}),
      ]);

      console.error(`Error processing image: ${imageUrl}`, error.message);
      throw error;
    }
  }

  return savedImages;
}

async function seedProductsAndRelations(
  queryRunner: QueryRunner,
  productRepository: Repository<Product>,
  imageRepository: Repository<Image>,
  categoryRepository: TreeRepository<Category>,
  products: ProductInterface[],
  categoriesMap: Map<string, string>,
): Promise<Map<number, string>> {
  const productsMap = new Map<number, string>();

  for (const product of products) {
    // Start a transaction for each product to ensure consistency
    await queryRunner.startTransaction();

    try {
      // Create product
      const newProduct = productRepository.create({
        id: uuidv4(),
        title: product.title,
        description: product.description,
        price: product.price,
        views: 0,
      });

      const savedProduct = await queryRunner.manager.save(newProduct);
      productsMap.set(product.id, savedProduct.id);

      // Link to category
      if (product.category) {
        const categoryId = categoriesMap.get(product.category);
        if (categoryId) {
          const category = await queryRunner.manager.findOne(Category, {
            where: { id: categoryId },
          });
          if (category) {
            savedProduct.categories = [category];
            await queryRunner.manager.save(savedProduct);
          }
        }
      }

      // Process images
      if (product.images?.length) {
        await processProductImages(
          queryRunner,
          product.images,
          savedProduct,
          imageRepository,
        );
      }

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error(`Error seeding product ${product.title}:`, error.message);
      throw error;
    }
  }

  return productsMap;
}

async function seedFeedback(
  feedbackRepository: Repository<Feedback>,
  products: ProductInterface[],
  productsMap: Map<number, string>,
  usersMap: Map<string, string>,
): Promise<void> {
  const feedbacks: DeepPartial<Feedback>[] = [];

  for (const product of products) {
    const newProductId = productsMap.get(product.id);
    if (!newProductId || !product.reviews?.length) continue;

    for (const review of product.reviews) {
      const userId = usersMap.get(review.reviewerEmail);
      if (!userId) continue;

      feedbacks.push({
        rating: review.rating,
        message: review.comment,
        user: { id: userId },
        product: { id: newProductId },
      });
    }
  }

  await feedbackRepository.save(feedbacks);
}
