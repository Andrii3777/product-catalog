import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoryProductsFilters } from './dto/category-products-query.dto';
import { Category } from '../category/entities/category.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { TreeRepository, Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { SearchQueryDto, PopularQueryDto } from './dto/product-query.dto';
import { PaginationDto } from '../utils/dto/pagination.dto';
import { subDays, subMonths, subYears } from 'date-fns';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: TreeRepository<Category>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async getAllProducts(query: PaginationDto) {
    const { page, limit } = query;

    const [products, total] = await this.productRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      relations: ['categories', 'images'],
    });

    return {
      data: products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async searchProducts(query: SearchQueryDto) {
    const { page, limit, query: searchQuery } = query;

    const [products, total] = await this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.categories', 'category')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.title ILIKE :query OR product.description ILIKE :query', {
        query: `%${searchQuery}%`,
      })
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getPopularProducts(query: PopularQueryDto) {
    const { page, limit, period } = query;

    let dateFilter;
    const now = new Date();

    switch (period) {
      case 'week':
        dateFilter = subDays(now, 7);
        break;
      case 'month':
        dateFilter = subMonths(now, 1);
        break;
      case 'year':
        dateFilter = subYears(now, 1);
        break;
      default:
        dateFilter = null;
    }

    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.categories', 'category')
      .leftJoinAndSelect('product.images', 'images')
      .orderBy('product.views', 'DESC');

    if (dateFilter) {
      queryBuilder.where('product.updatedAt >= :date', { date: dateFilter });
    }

    const [products, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getProductById(id: string) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['categories', 'images', 'feedbacks'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.productRepository.update(id, {
      views: product.views + 1,
    });

    return product;
  }

  async getCategoryProducts(
    categoryId: string,
    pagination: { page: number; limit: number },
    filters: CategoryProductsFilters,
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
    const categoryIds = this.extractCategoryIdsIterative(subCategories);

    // Build base query
    const query = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.categories', 'category')
      .where('category.id IN (:...categoryIds)', { categoryIds });

    // Apply price filters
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

    // Apply sorting
    if (filters.sortBy) {
      const orderDirection = filters.order || 'ASC';
      query.orderBy(`product.${filters.sortBy}`, orderDirection);
    }

    // Apply pagination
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

  private extractCategoryIdsIterative(category: Category): string[] {
    const ids: string[] = [];
    const stack: Category[] = [category];

    while (stack.length) {
      const current = stack.pop()!;
      ids.push(current.id);
      if (current.children) {
        stack.push(...current.children);
      }
    }

    return ids;
  }
}
