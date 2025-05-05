import { QueryRunner } from 'typeorm';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';

interface Product {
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
    // 1. Fetch products data
    const products = await fetchProductsData();

    // 2. Seed users from reviews
    const usersMap = await seedUsersFromReviews(queryRunner, products);

    // 3. Seed categories
    const categoriesMap = await seedCategories(queryRunner, products);

    // 4. Seed products and relations
    const productsMap = await seedProductsAndRelations(
      queryRunner,
      products,
      categoriesMap,
    );

    // 5. Seed feedback
    await seedFeedback(queryRunner, products, productsMap, usersMap);
  } catch (error) {
    console.error('Seed failed:', error);
    throw error;
  }
}

async function fetchProductsData(): Promise<Product[]> {
  const response = await axios.get('https://dummyjson.com/products?limit=100');
  if (!response.data?.products) {
    throw new Error('Invalid products data structure');
  }
  return response.data.products;
}

async function seedUsersFromReviews(
  queryRunner: QueryRunner,
  products: Product[],
): Promise<Map<string, string>> {
  const usersMap = new Map<string, string>();
  const allReviews = products.flatMap((p) => p.reviews || []);
  const uniqueEmails = [...new Set(allReviews.map((r) => r.reviewerEmail))];

  for (const email of uniqueEmails) {
    const review = allReviews.find((r) => r.reviewerEmail === email);
    if (!review) continue;

    const userId = uuidv4();
    const passwordHash = await bcrypt.hash('password123', 10);

    await queryRunner.query(
      `INSERT INTO users (id, name, email, password_hash, created_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
      [userId, review.reviewerName, email, passwordHash],
    );

    usersMap.set(email, userId);
  }

  return usersMap;
}

async function seedCategories(
  queryRunner: QueryRunner,
  products: Product[],
): Promise<Map<string, string>> {
  const categoriesMap = new Map<string, string>();
  const uniqueCategories = [...new Set(products.map((p) => p.category))].filter(
    Boolean,
  );

  for (const categoryName of uniqueCategories) {
    const categoryId = uuidv4();
    await queryRunner.query(
      `INSERT INTO categories (id, name, parent_id, created_at)
       VALUES ($1, $2, NULL, CURRENT_TIMESTAMP)`,
      [categoryId, categoryName],
    );

    categoriesMap.set(categoryName, categoryId);
  }

  return categoriesMap;
}

async function seedProductsAndRelations(
  queryRunner: QueryRunner,
  products: Product[],
  categoriesMap: Map<string, string>,
): Promise<Map<number, string>> {
  const productsMap = new Map<number, string>();

  for (const product of products) {
    const productId = uuidv4();
    await queryRunner.query(
      `INSERT INTO products (id, title, description, price, views, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [productId, product.title, product.description, product.price],
    );

    productsMap.set(product.id, productId);

    // Link product to category
    if (product.category) {
      const categoryId = categoriesMap.get(product.category);
      if (categoryId) {
        await queryRunner.query(
          `INSERT INTO product_categories (product_id, category_id)
           VALUES ($1, $2)`,
          [productId, categoryId],
        );
      }
    }

    // Add product images
    if (product.images?.length) {
      await queryRunner.query(
        `INSERT INTO images (id, original_path, preview_path, file_size, product_id)
         VALUES ($1, $2, NULL, NULL, $3)`,
        [uuidv4(), product.images[0], productId],
      );
    }
  }

  return productsMap;
}

async function seedFeedback(
  queryRunner: QueryRunner,
  products: Product[],
  productsMap: Map<number, string>,
  usersMap: Map<string, string>,
): Promise<void> {
  for (const product of products) {
    const newProductId = productsMap.get(product.id);
    if (!newProductId || !product.reviews?.length) continue;

    for (const review of product.reviews) {
      const userId = usersMap.get(review.reviewerEmail);
      if (!userId) continue;

      await queryRunner.query(
        `INSERT INTO feedback (id, rating, message, user_id, product_id, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          uuidv4(),
          review.rating,
          review.comment,
          userId,
          newProductId,
          new Date(review.date).toISOString(),
        ],
      );
    }
  }
}
