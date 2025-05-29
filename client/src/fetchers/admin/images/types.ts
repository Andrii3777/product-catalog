export interface UploadedImage {
  id: string;
  originalPath: string;
  previewPath: string;
  fileSize: number;
  product: {
    id: string;
    title: string;
  };
}

export interface UploadImagesResponse {
  ok: boolean;
  code: number;
  message: string;
  data: UploadedImage[];
}

export interface UploadImagesPayload {
  productId: string;
  images: File[];
}
