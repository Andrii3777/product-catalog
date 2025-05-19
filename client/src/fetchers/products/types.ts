export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  views: number;
  isRecommended: boolean;
  categories: string[];
  images: Image[];
  createdAt: string;
  updatedAt: string;
}

export interface Image {
  id: string;
  originalPath: string;
  previewPath: string;
  fileSize: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface RecommendedProductsResponse {
  ok: boolean;
  code: number;
  message: string;
  data: {
    data: Product[];
    pagination: Pagination;
  };
}

export interface PopularProductsResponse {
  ok: boolean;
  code: number;
  message: string;
  data: {
    data: Product[];
    pagination: Pagination;
  };
}

export interface SearchProductsResponse {
  ok: boolean;
  code: number;
  message: string;
  data: {
    data: Product[];
    pagination: Pagination;
  };
}

export interface SearchProductsParams {
  query: string;
  page?: number;
  limit?: number;
}

export interface RecommendedProductsParams {
  page?: number;
  limit?: number;
}

export interface PopularProductsParams {
  period?: "week" | "month" | "year";
  page?: number;
  limit?: number;
}
