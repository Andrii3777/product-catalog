import type { Category } from "../categories";

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  views: number;
  isRecommended: boolean;
  categories: Category[];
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

export interface Feedback {
  id: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: string;
  message: string;
}

export interface ProductDetails extends Product {
  feedbacks: Feedback[];
}

export interface ProductByIdResponse {
  ok: boolean;
  code: number;
  message: string;
  data: ProductDetails;
}

export interface CategoryInfo {
  id: string;
  name: string;
}

export interface CategoryProduct extends Omit<Product, "categories"> {
  categories: CategoryInfo[];
}

export interface CategoryProductsResponse {
  ok: boolean;
  code: number;
  message: string;
  data: {
    data: Product[];
    pagination: Pagination;
  };
}

export interface CategoryProductsParams {
  page?: number;
  limit?: number;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: "price" | "title" | "createdAt" | "views";
  order?: "ASC" | "DESC";
}

export interface RecentlyViewedProduct {
  id: string;
  product: Product;
  viewedAt: string;
}

export interface RecentlyViewedResponse {
  ok: boolean;
  code: number;
  message: string;
  data: RecentlyViewedProduct[];
}

export interface RecentlyViewedParams {
  limit?: number;
}
