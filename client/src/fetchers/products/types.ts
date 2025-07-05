import type { CategoryInfo } from "../categories/types";
import type { BaseResponse, Image, Pagination } from "../types";

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  views: number;
  isRecommended: boolean;
  categories: CategoryInfo[];
  images: Image[];
  createdAt: string;
  updatedAt: string;
}

export interface RecommendedProductsResponse extends BaseResponse {
  data: {
    data: Product[];
    pagination: Pagination;
  };
}

export interface PopularProductsResponse extends BaseResponse {
  data: {
    data: Product[];
    pagination: Pagination;
  };
}

export interface SearchProductsResponse extends BaseResponse {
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

export interface ProductByIdResponse extends BaseResponse {
  data: ProductDetails;
}

export interface CategoryProduct extends Omit<Product, "categories"> {
  categories: CategoryInfo[];
}

export interface CategoryProductsResponse extends BaseResponse {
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

export interface RecentlyViewedResponse extends BaseResponse {
  data: RecentlyViewedProduct[];
}

export interface RecentlyViewedParams {
  limit?: number;
}
