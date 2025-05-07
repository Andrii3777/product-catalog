import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  Req,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { FeedbackService } from './feedback.service';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import {
  ApiBody,
  ApiCookieAuth,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { ResponseDto, formatResponse } from '../../utils/response.util';
import { PaginationDto } from '../utils/dto/pagination.dto';

@ApiTags('Feedback')
@ApiCookieAuth()
@Controller('feedback')
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  /**
   * Creates a new feedback
   * @param req - Request object with authenticated user
   * @param dto - Feedback creation data
   * @returns The created feedback
   */
  @Post()
  @UseGuards(AuthGuard)
  @ApiBody({ type: CreateFeedbackDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Feedback created successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User or product not found',
  })
  async createFeedback(
    @Req() req: Request,
    @Body() dto: CreateFeedbackDto,
  ): Promise<ResponseDto> {
    const feedback = await this.feedbackService.createFeedback(
      req.user.id,
      dto,
    );
    return formatResponse(
      true,
      HttpStatus.CREATED,
      'Feedback created successfully',
      feedback,
    );
  }

  /**
   * Gets all feedbacks for a specific product
   * @param productId - ID of the product
   * @returns Array of feedbacks for the product
   */
  @Get('product/:productId')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Product feedbacks retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Product not found',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  async getProductFeedbacks(
    @Param('productId') productId: string,
    @Query() query: PaginationDto,
  ): Promise<ResponseDto> {
    const feedbacks = await this.feedbackService.getProductFeedbacks(
      productId,
      query,
    );
    return formatResponse(
      true,
      HttpStatus.OK,
      'Product feedbacks retrieved successfully',
      feedbacks,
    );
  }
}
