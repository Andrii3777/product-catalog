import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, TreeRepository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Product } from '../product/entities/product.entity';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: TreeRepository<Category>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async createCategory(
    createCategoryDto: CreateCategoryDto,
  ): Promise<Category> {
    const { name, parentId } = createCategoryDto;

    const category = this.categoryRepository.create({ name });

    if (parentId) {
      const parent = await this.categoryRepository.findOne({
        where: { id: parentId },
      });
      if (!parent) {
        throw new NotFoundException('Parent category not found');
      }
      category.parent = parent;
    }

    return this.categoryRepository.save(category);
  }

  // Update category
  async updateCategory(
    id: string,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const { name, parentId } = updateCategoryDto;

    if (name) {
      category.name = name;
    }

    if (parentId) {
      // Check that the category does not become its own parent
      if (parentId === category.id) {
        throw new BadRequestException('Category cannot be its own parent');
      }

      const parent = await this.categoryRepository.findOne({
        where: { id: parentId },
      });
      if (!parent) {
        throw new NotFoundException('Parent category not found');
      }

      // Check that the new parent category is not a descendant of the current category
      /* const descendants = await this.categoryRepository.findDescendants(parent);
      if (descendants.some((descendant) => descendant.id === category.id)) {
        throw new BadRequestException(
          'Parent category cannot be a descendant of the current category',
        );
      } */

      category.parent = parent;
    }

    return this.categoryRepository.save(category);
  }

  async deleteCategory(id: string): Promise<void> {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    // Get the category tree (including the category itself and its children)
    const descendantsTree =
      await this.categoryRepository.findDescendantsTree(category);
    const allCategories = this.flattenTree(descendantsTree);

    // Delete records from product_categories for all categories to be deleted
    const categoryIds = allCategories.map((cat) => cat.id);
    await this.categoryRepository.manager
      .createQueryBuilder()
      .delete()
      .from('product_categories')
      .where('category_id IN (:...ids)', { ids: categoryIds })
      .execute();

    // Delete categories in order from leaves to root (from end of array)
    for (let i = allCategories.length - 1; i >= 0; i--) {
      await this.categoryRepository.manager
        .createQueryBuilder()
        .delete()
        .from('categories')
        .where('id = :id', { id: allCategories[i].id })
        .execute();
    }
  }

  async getCategoriesTree(): Promise<Category[]> {
    return this.categoryRepository.findTrees();
  }

  /**
   * Take a category tree and flatten it into a single array of categories
   * @param category Category tree to flatten
   * @returns Array of flattened categories
   */
  private flattenTree(category: Category): Category[] {
    const result: Category[] = [];
    const stack: Category[] = [category];

    while (stack.length) {
      const current = stack.pop()!;
      result.push(current);
      if (current.children && current.children.length > 0) {
        stack.push(...current.children);
      }
    }

    return result;
  }

  async getFlatCategories(): Promise<Category[]> {
    const rootCategories = await this.categoryRepository.findRoots();

    const allTrees = await Promise.all(
      rootCategories.map((root) =>
        this.categoryRepository.findDescendantsTree(root),
      ),
    );

    const flatCategories: Category[] = [];
    allTrees.forEach((tree) => {
      const flattened = this.flattenTree(tree);
      flatCategories.push(...flattened);
    });

    return flatCategories;
  }
}
