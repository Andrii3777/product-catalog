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

  async rebuildTreeStructure(): Promise<void> {
    return this.categoryRepository.manager.transaction(async (manager) => {
      // 1. Get a flat list of categories with parent information
      const categories = await manager.query(`
      SELECT id, name, "parentId", "created_at" 
      FROM categories 
      ORDER BY "parentId" NULLS FIRST, "created_at" ASC
    `);

      // 2. Build a map for quick access
      const categoryMap: Map<string, Category> = new Map(
        categories.map((c) => [c.id, c]),
      );

      // 3. Initialize counters
      const counters = new Map();
      let globalCounter = 1;

      // 4. Recursive function
      const processCategory = (categoryId: string): number => {
        const category = categoryMap.get(categoryId);
        if (!category) return globalCounter;

        category.nsleft = globalCounter++;
        counters.set(category.id, { nsleft: category.nsleft });

        // Process children
        const children = categories.filter((c) => c.parentId === category.id);
        for (const child of children) {
          globalCounter = processCategory(child.id);
        }

        category.nsright = globalCounter++;
        counters.set(category.id, {
          ...counters.get(category.id),
          nsright: category.nsright,
        });

        return globalCounter;
      };

      // 5. Process root categories
      const roots = categories.filter((c) => !c.parentId);
      for (const root of roots) {
        globalCounter = processCategory(root.id);
      }

      // 6. Mass update
      const updateQueries = [];
      for (const [id, { nsleft, nsright }] of counters) {
        updateQueries.push(
          manager.query(
            `UPDATE categories SET nsleft = $1, nsright = $2 WHERE id = $3`,
            [nsleft, nsright, id],
          ),
        );
      }

      await Promise.all(updateQueries);
    });
  }

  async createCategory(
    createCategoryDto: CreateCategoryDto,
  ): Promise<Category> {
    return this.categoryRepository.manager.transaction(async (manager) => {
      const { name, parentId } = createCategoryDto;

      if (!parentId) {
        const existingRootCount = await manager.count(Category, {
          where: { parent: null },
        });

        if (existingRootCount > 0) {
          throw new BadRequestException(
            'Root category already exists. Only one root category is allowed.',
          );
        }
      }

      const category = manager.create(Category, { name });

      if (parentId) {
        const parent = await manager.findOne(Category, {
          where: { id: parentId },
        });
        if (!parent) {
          throw new NotFoundException('Parent category not found');
        }
        category.parent = parent;
      }

      return manager.save(category);
    });
  }

  async updateCategory(
    id: string,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    const updatedCategory = await this.categoryRepository.manager.transaction(
      async (manager) => {
        const category = await manager.findOne(Category, {
          where: { id },
          relations: ['parent', 'children'],
        });
        if (!category) {
          throw new NotFoundException('Category not found');
        }

        const { name, parentId } = updateCategoryDto;

        if (name) {
          category.name = name;
        }

        if (parentId !== undefined) {
          if (parentId === category.id) {
            throw new BadRequestException('Category cannot be its own parent');
          }

          if (parentId === null) {
            const existingRootCount = await manager.count(Category, {
              where: { parent: null },
            });
            if (existingRootCount > 0) {
              throw new BadRequestException(
                'Root category already exists. Only one root category is allowed',
              );
            }
            category.parent = null;
          } else {
            const parent = await manager.findOne(Category, {
              where: { id: parentId },
            });
            if (!parent) {
              throw new NotFoundException('Parent category not found');
            }

            const descendantsTree = await manager
              .getTreeRepository(Category)
              .findDescendantsTree(category);

            const allDescendants = this.flattenTree(descendantsTree);
            const isDescendant = allDescendants.some(
              (desc) => desc.id === parentId,
            );

            if (isDescendant) {
              throw new BadRequestException(
                'Cannot set a descendant category as parent',
              );
            }

            category.parent = parent;
          }

          await manager.save(category);

          const fullDescendantsTree = await manager
            .getTreeRepository(Category)
            .findDescendantsTree(category);

          const allDescendants = this.flattenTree(fullDescendantsTree).filter(
            (desc) => desc.id !== category.id,
          );

          if (category.children) {
            for (const child of category.children) {
              child.parent = category;
              await manager.save(child);
            }
          }

          return manager.findOne(Category, {
            where: { id },
            relations: ['parent', 'children'],
          });
        }

        return manager.save(category);
      },
    );

    await this.rebuildTreeStructure();
    return this.categoryRepository.findOne({
      where: { id },
      relations: ['parent', 'children'],
    });
  }

  async deleteCategory(id: string): Promise<void> {
    return this.categoryRepository.manager.transaction(async (manager) => {
      const category = await manager.findOne(Category, { where: { id } });
      if (!category) {
        throw new NotFoundException('Category not found');
      }

      // Get the category tree (including the category itself and its children)
      const descendantsTree = await manager
        .getTreeRepository(Category)
        .findDescendantsTree(category);
      const allCategories = this.flattenTree(descendantsTree);

      // Delete records from product_categories for all categories to be deleted
      const categoryIds = allCategories.map((cat) => cat.id);
      await manager
        .createQueryBuilder()
        .delete()
        .from('product_categories')
        .where('category_id IN (:...ids)', { ids: categoryIds })
        .execute();

      // Delete categories in order from leaves to root (from end of array)
      for (let i = allCategories.length - 1; i >= 0; i--) {
        await manager
          .createQueryBuilder()
          .delete()
          .from('categories')
          .where('id = :id', { id: allCategories[i].id })
          .execute();
      }
    });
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
