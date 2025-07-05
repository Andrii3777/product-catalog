import { api } from "../../api/axios";
import type {
  CategoryProductsResponse,
  CategoryProductsParams,
} from "./types";

/**
 * Fetches products in a category (including subcategories)
 * @param categoryId UUID of the category
 * @param params Query parameters (pagination, filters, sorting)
 * @returns Promise with category products data
 * @throws {AxiosError} When category not found or request fails
 */
export const getCategoryProducts = async (
  categoryId: string,
  params?: CategoryProductsParams
): Promise<CategoryProductsResponse> => {
  if (
    (params?.minPrice !== undefined && params.minPrice < 0) ||
    (params?.maxPrice !== undefined && params.maxPrice < 0)
  ) {
    throw new Error("Price cannot be negative");
  }

  if (
    params?.minPrice !== undefined &&
    params?.maxPrice !== undefined &&
    params.minPrice > params.maxPrice
  ) {
    throw new Error("Minimum price cannot be greater than maximum price");
  }

  try {
    const response = await api.get<CategoryProductsResponse>(
      `/products/category/${categoryId}`,
      {
        params: {
          page: params?.page || 1,
          limit: params?.limit || 10,
          minPrice: params?.minPrice,
          maxPrice: params?.maxPrice,
          sortBy: params?.sortBy,
          order: params?.order || "ASC",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      `Failed to fetch products for category ${categoryId}:`,
      error
    );
    throw error;
  }
};
