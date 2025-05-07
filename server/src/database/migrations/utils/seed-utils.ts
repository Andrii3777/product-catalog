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
      parent: rootCategory, // All categories will be children of root
    });

    await categoryRepository.save(category);
    categoriesMap.set(categoryName, category.id);
  }

  return categoriesMap;
}

async function seedProductsAndRelations(
  productRepository: Repository<Product>,
  imageRepository: Repository<Image>,
  categoryRepository: TreeRepository<Category>,
  products: ProductInterface[],
  categoriesMap: Map<string, string>,
): Promise<Map<number, string>> {
  const productsMap = new Map<number, string>();

  for (const product of products) {
    // Create product
    const newProduct = productRepository.create({
      id: uuidv4(),
      title: product.title,
      description: product.description,
      price: product.price,
      views: 0,
    });

    await productRepository.save(newProduct);
    productsMap.set(product.id, newProduct.id);

    // Link to category
    if (product.category) {
      const categoryId = categoriesMap.get(product.category);
      if (categoryId) {
        const category = await categoryRepository.findOne({
          where: { id: categoryId },
        });
        if (category) {
          newProduct.categories = [category];
          await productRepository.save(newProduct);
        }
      }
    }

    const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
    const originalsDir = path.join(uploadsDir, 'originals');
    const previewsDir = path.join(uploadsDir, 'previews');

    await fs.mkdir(originalsDir, { recursive: true });
    await fs.mkdir(previewsDir, { recursive: true });

    // Add images
    if (product.images?.length) {
      const imageUrl = product.images[0];
      const imageId = uuidv4();

      try {
        const response = await axios.get(imageUrl, {
          responseType: 'arraybuffer',
        });
        const buffer = Buffer.from(response.data);

        const originalFilename = `${imageId}.webp`;
        const previewFilename = `${imageId}-preview.webp`;

        const originalPath = path.join(originalsDir, originalFilename);
        const previewPath = path.join(previewsDir, previewFilename);

        // Save the original image
        await fs.writeFile(originalPath, buffer);

        // Create and save the preview
        await sharp(buffer)
          .resize(300, 300, { fit: 'cover' })
          .toFile(previewPath);

        const image = imageRepository.create({
          id: imageId,
          originalPath: originalFilename,
          previewPath: previewFilename,
          fileSize: buffer.byteLength,
          product: newProduct,
        });

        await imageRepository.save(image);
      } catch (error) {
        console.error(`Error loading image: ${imageUrl}`, error.message);
      }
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
