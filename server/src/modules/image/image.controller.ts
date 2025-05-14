import { Controller, Post, Body, Get, HttpStatus } from '@nestjs/common';
import { ImageService } from './image.service';
import { formatResponse } from 'src/utils/response.util';

@Controller('images')
export class ImageController {
  constructor(private readonly imageService: ImageService) {}

  @Get()
  async findAll() {
    const images = await this.imageService.findAll();

    return formatResponse(
      true,
      HttpStatus.OK,
      'Images retrieved successfully',
      images,
    );
  }
}
