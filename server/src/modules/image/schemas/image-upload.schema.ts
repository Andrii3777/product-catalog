import { SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';

export const ImageUploadSchema: SchemaObject = {
  type: 'object',
  properties: {
    productId: { type: 'string', format: 'uuid' },
    images: {
      type: 'array',
      items: { type: 'string', format: 'binary' },
    },
  },
};
