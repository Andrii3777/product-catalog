import {
  BadRequestException,
  Body,
  Controller,
  HttpStatus,
  Post,
  Req,
  UploadedFiles,
  UseInterceptors,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { ImageService } from './image.service';
import { formatResponse } from 'src/utils/response.util';
import { CustomRequest } from './interfaces/request.interface';
import { ImageUploadInterceptor } from './interceptors/image-upload.interceptor';
import { ImageUploadSchema } from './schemas/image-upload.schema';

@ApiTags('Admin Image')
@Controller('admin/images')
export class AdminImageController {
  constructor(private readonly imageService: ImageService) {}

  @Post('upload')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: ImageUploadSchema })
  @UseInterceptors(ImageUploadInterceptor())
  async uploadImages(
    @Body('productId', ParseUUIDPipe) productId: string,
    @UploadedFiles() files: { images?: Express.Multer.File[] },
    @Req() req: CustomRequest,
  ) {
    if (req.fileValidationError) {
      throw new BadRequestException(req.fileValidationError);
    }

    if (!files?.images || files.images.length === 0) {
      throw new BadRequestException('At least one image is required');
    }

    const savedImages = await this.imageService.processAndSaveImages(
      files.images,
      productId,
    );

    return formatResponse(
      true,
      HttpStatus.CREATED,
      'Images uploaded successfully',
      savedImages,
    );
  }
}
