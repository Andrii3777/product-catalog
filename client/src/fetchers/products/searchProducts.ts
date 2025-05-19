import { api } from "../../api/axios";
import type { SearchProductsResponse, SearchProductsParams } from "./types";

/**
 * Searches products by title or description
 * @param params Search parameters (query is required)
 * @returns Promise with search results
 * @throws {AxiosError} When request fails or query is missing
 */
export const searchProducts = async (
  params: SearchProductsParams
): Promise<SearchProductsResponse> => {
  try {
    const response = await api.get<SearchProductsResponse>("/products/search", {
      params: {
        query: params.query,
        page: params.page || 1,
        limit: params.limit || 10,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Failed to search products:", error);
    throw error;
  }
};
