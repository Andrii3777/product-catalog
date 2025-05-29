import type { Product } from "../../products";

export interface CreateProductPayload {
  title: string;
  description: string;
  price: number;
  categoryId: string;
}

export interface CreateProductResponse {
  ok: boolean;
  code: number;
  message: string;
  data: Product;
}

export interface UpdateProductPayload {
  title?: string;
  description?: string;
  price?: number;
  categoryId?: string;
}

export interface UpdateProductResponse {
  ok: boolean;
  code: number;
  message: string;
  data: Product;
}

export interface DeleteProductResponse {
  ok: boolean;
  code: number;
  message: string;
  data: null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface GetProductsResponse {
  ok: boolean;
  code: number;
  message: string;
  data: {
    data: Product[];
    pagination: Pagination;
  };
}

export interface RecommendProductResponse {
  ok: boolean;
  code: number;
  message: string;
  data: Product;
}
