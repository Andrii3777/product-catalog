import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Feedback } from './entities/feedback.entity';
import { Product } from '../product/entities/product.entity';
import { User } from '../user/entities/user.entity';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { PaginationDto } from '../utils/dto/pagination.dto';

@Injectable()
export class FeedbackService {
  constructor(
    @InjectRepository(Feedback)
    private readonly feedbackRepository: Repository<Feedback>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * Creates a new feedback for a product
   * @param userId - ID of the user leaving feedback
   * @param dto - Feedback creation data
   * @returns The created feedback
   */
  async createFeedback(userId: string, dto: CreateFeedbackDto) {
    return this.feedbackRepository.manager.transaction(async (manager) => {
      const user = await manager.findOne(User, { where: { id: userId } });
      if (!user) {
        throw new NotFoundException('User not found');
      }

      const product = await manager.findOne(Product, {
        where: { id: dto.productId },
      });
      if (!product) {
        throw new NotFoundException('Product not found');
      }

      const feedback = manager.create(Feedback, {
        rating: dto.rating,
        message: dto.message,
        user,
        product,
      });

      return manager.save(feedback);
    });
  }

  /**
   * Gets paginated feedbacks for a specific product
   * @param productId - ID of the product
   * @param pagination - Pagination parameters (page, limit)
   * @returns Paginated feedbacks for the product
   */
  async getProductFeedbacks(productId: string, pagination: PaginationDto) {
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const { page, limit } = pagination;

    const [feedbacks, total] = await this.feedbackRepository.findAndCount({
      where: { product: { id: productId } },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data: feedbacks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
