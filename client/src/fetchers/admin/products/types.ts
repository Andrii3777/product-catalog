import type { BaseResponse, Pagination } from "../../types";
import type { Product } from "../../products/types";

export interface CreateProductPayload {
  title: string;
  description: string;
  price: number;
  categoryId: string;
}

export interface CreateProductResponse extends BaseResponse {
  data: Product;
}

export interface UpdateProductPayload {
  title?: string;
  description?: string;
  price?: number;
  categoryId?: string;
}

export interface UpdateProductResponse extends BaseResponse {
  data: Product;
}

export interface DeleteProductResponse extends BaseResponse {
  data: null;
}

export interface GetProductsResponse extends BaseResponse {
  data: {
    data: Product[];
    pagination: Pagination;
  };
}

export interface RecommendProductResponse extends BaseResponse {
  data: Product;
}
