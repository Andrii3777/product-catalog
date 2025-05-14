import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { CustomRequest } from 'src/modules/image/interfaces/request.interface';

export function ImageUploadInterceptor() {
  return FileFieldsInterceptor([{ name: 'images', maxCount: 5 }], {
    storage: diskStorage({
      destination: './uploads/tmp',
      filename: (_req, file, cb) => {
        const uniqueSuffix = uuidv4();
        const ext = extname(file.originalname);
        cb(null, `${uniqueSuffix}${ext}`);
      },
    }),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
      const ext = extname(file.originalname).toLowerCase();
      const allowedTypes = ['.jpeg', '.jpg', '.png', '.webp'];
      if (!allowedTypes.includes(ext)) {
        (req as CustomRequest).fileValidationError = 'Forbidden file extension';
        return cb(null, false);
      }
      cb(null, true);
    },
  });
}
