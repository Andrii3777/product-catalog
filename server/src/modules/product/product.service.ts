import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoryProductsFilters } from './dto/category-products-query.dto';
import { Category } from '../category/entities/category.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { TreeRepository, Repository, EntityManager } from 'typeorm';
import { Product, ViewedProduct } from './entities/product.entity';
import { SearchQueryDto, PopularQueryDto } from './dto/product-query.dto';
import { PaginationDto } from '../utils/dto/pagination.dto';
import { subDays, subMonths, subYears } from 'date-fns';
import { UpdateProductDto } from './dto/update-product.dto';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: TreeRepository<Category>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(ViewedProduct)
    private readonly viewedProductRepository: Repository<ViewedProduct>,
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

  /* async searchProducts(query: SearchQueryDto) {
    const { page, limit, query: searchQuery } = query;

    const [products, total] = await this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.categories', 'category')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.search_vector @@ to_tsquery(:query)', {
        query: `(${searchQuery.replace(/\s+/g, ' | ')})`,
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
  } */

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

  async getProductById(id: string, userId?: string) {
    return this.productRepository.manager.transaction(async (manager) => {
      const product = await manager.findOne(Product, {
        where: { id },
        relations: ['categories', 'images', 'feedbacks'],
      });

      if (!product) {
        throw new NotFoundException('Product not found');
      }

      await manager.update(Product, id, { views: product.views + 1 });

      if (userId) {
        await this.addToViewedProducts(userId, product.id, manager);
      }

      return product;
    });
  }

  private async addToViewedProducts(
    userId: string,
    productId: string,
    manager: EntityManager,
  ) {
    const existing = await manager.findOne(ViewedProduct, {
      where: { user: { id: userId }, product: { id: productId } },
    });

    if (existing) {
      // Update the view time if the record already exists
      await manager.update(ViewedProduct, existing.id, {
        viewedAt: new Date(),
      });
    } else {
      await manager.save(ViewedProduct, {
        user: { id: userId },
        product: { id: productId },
      });

      // Check the limit and delete old records if necessary
      await this.enforceViewedProductsLimit(userId, manager);
    }
  }

  private async enforceViewedProductsLimit(
    userId: string,
    manager: EntityManager,
    limit = 10,
  ) {
    const count = await manager.count(ViewedProduct, {
      where: { user: { id: userId } },
    });

    if (count > limit) {
      // Find the oldest records above the limit
      const oldest = await manager.find(ViewedProduct, {
        where: { user: { id: userId } },
        order: { viewedAt: 'ASC' },
        take: count - limit,
      });

      // delete them
      await manager.remove(ViewedProduct, oldest);
    }
  }

  async getRecentlyViewedProducts(userId: string, limit = 10) {
    return this.viewedProductRepository.find({
      where: { user: { id: userId } },
      relations: ['product', 'product.images'],
      order: { viewedAt: 'DESC' },
      take: limit,
    });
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
      .leftJoinAndSelect('product.images', 'images')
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

  async createProduct(createProductDto: CreateProductDto): Promise<Product> {
    return this.productRepository.manager.transaction(async (manager) => {
      const { title, description, price, categoryId } = createProductDto;

      const product = manager.create(Product, {
        title,
        description,
        price,
        views: 0,
        isRecommended: false,
      });

      if (categoryId) {
        const category = await manager.findOne(Category, {
          where: { id: categoryId },
        });
        if (!category) {
          throw new NotFoundException('Category not found');
        }
        product.categories = [category];
      }

      return manager.save(product);
    });
  }

  async updateProduct(
    id: string,
    updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    return this.productRepository.manager.transaction(async (manager) => {
      const product = await manager.findOne(Product, { where: { id } });
      if (!product) {
        throw new NotFoundException('Product not found');
      }

      if (updateProductDto.categoryId) {
        const category = await manager.findOne(Category, {
          where: { id: updateProductDto.categoryId },
        });
        if (!category) {
          throw new NotFoundException('Category not found');
        }
        product.categories = [category];
      }

      Object.assign(product, updateProductDto);
      return manager.save(product);
    });
  }

  async deleteProduct(id: string): Promise<void> {
    return this.productRepository.manager.transaction(async (manager) => {
      const product = await manager.findOne(Product, {
        where: { id },
      });

      if (!product) {
        throw new NotFoundException('Product not found');
      }

      await manager.remove(Product, product);
    });
  }

  async addToRecommended(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    product.isRecommended = true;
    return this.productRepository.save(product);
  }

  async removeFromRecommended(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    product.isRecommended = false;
    return this.productRepository.save(product);
  }

  async getRecommendedProducts(query: PaginationDto) {
    const { page, limit } = query;

    const [products, total] = await this.productRepository.findAndCount({
      where: { isRecommended: true },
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
}
