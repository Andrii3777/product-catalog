import { api } from "../../api/axios";
import type {
  RecommendedProductsResponse,
  RecommendedProductsParams,
} from "./types";

/**
 * Fetches recommended products with pagination
 * @param params Page and limit parameters
 * @returns Promise with recommended products data
 * @throws {AxiosError} When request fails
 */
export const getRecommendedProducts = async (
  params?: RecommendedProductsParams,
): Promise<RecommendedProductsResponse> => {
  try {
    const response = await api.get<RecommendedProductsResponse>(
      "/products/recommended",
      {
        params: {
          page: params?.page || 1,
          limit: params?.limit || 12,
        },
      },
    );

    console.log("Recommended products", response.data);
    return response.data;
  } catch (error) {
    console.error("Failed to fetch recommended products:", error);
    throw error;
  }
};
