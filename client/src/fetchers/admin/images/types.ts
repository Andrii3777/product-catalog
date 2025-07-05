import type { BaseResponse, Image } from "../../types";

export interface UploadedImage extends Image {
  product: {
    id: string;
    title: string;
  };
}

export interface UploadImagesResponse extends BaseResponse {
  data: UploadedImage[];
}

export interface UploadImagesPayload {
  productId: string;
  images: File[];
}
