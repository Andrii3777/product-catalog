import { api } from "../../api/axios";
import type { PopularProductsResponse, PopularProductsParams } from "./types";

/**
 * Fetches popular products with optional period filter and pagination
 * @param params Query parameters (period, page, limit)
 * @returns Promise with popular products data
 * @throws {AxiosError} When request fails
 */
export const getPopularProducts = async (
  params?: PopularProductsParams
): Promise<PopularProductsResponse> => {
  try {
    const response = await api.get<PopularProductsResponse>(
      "/products/popular",
      {
        params: {
          period: params?.period,
          page: params?.page || 1,
          limit: params?.limit || 10,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Failed to fetch popular products:", error);
    throw error;
  }
};
