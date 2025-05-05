import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, TreeRepository } from 'typeorm';
import { Category } from './entities/category.entity';
import { Product } from '../product/entities/product.entity';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: TreeRepository<Category>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async getCategoriesTree(): Promise<Category[]> {
    return this.categoryRepository.findTrees();
  }

  async getCategoryProducts(
    categoryId: string,
    pagination: { page: number; limit: number },
    filters: {
      minPrice?: number;
      maxPrice?: number;
      sortBy?: 'price' | 'name' | 'createdAt';
      order?: 'ASC' | 'DESC';
    } = {},
  ) {
    const category = await this.categoryRepository.findOne({
      where: { id: categoryId },
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    // Get all category IDs (including subcategories)
    const subCategories =
      await this.categoryRepository.findDescendantsTree(category);
    const categoryIds = this.extractCategoryIds(subCategories);

    // Build base query
    const query = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.categories', 'category')
      .where('category.id IN (:...categoryIds)', { categoryIds });

    // Price filtering
    if (filters.minPrice !== undefined) {
      query.andWhere('product.price >= :minPrice', {
        minPrice: filters.minPrice,
      });
    }
    if (filters.maxPrice !== undefined) {
      query.andWhere('product.price <= :maxPrice', {
        maxPrice: filters.maxPrice,
      });
    }

    // Sorting
    if (filters.sortBy) {
      const orderDirection = filters.order || 'ASC';
      query.orderBy(`product.${filters.sortBy}`, orderDirection);
    }

    // Pagination
    const [products, total] = await query
      .skip((pagination.page - 1) * pagination.limit)
      .take(pagination.limit)
      .getManyAndCount();

    return {
      data: products,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        totalPages: Math.ceil(total / pagination.limit),
      },
    };
  }

  private extractCategoryIds(category: Category): string[] {
    const ids = [category.id];
    if (category.children) {
      category.children.forEach((child) => {
        ids.push(...this.extractCategoryIds(child));
      });
    }
    return ids;
  }
}
