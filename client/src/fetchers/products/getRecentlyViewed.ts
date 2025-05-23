import { protectedApi } from "../../api/axios";
import type { RecentlyViewedResponse, RecentlyViewedParams } from "./types";

/**
 * Fetches recently viewed products for authenticated user
 * @param params Query parameters (limit)
 * @returns Promise with recently viewed products
 * @throws {AxiosError} When request fails
 */
export const getRecentlyViewed = async (
  params?: RecentlyViewedParams
): Promise<RecentlyViewedResponse> => {
  try {
    const response = await protectedApi.get<RecentlyViewedResponse>(
      "/products/recently-viewed",
      {
        params: {
          limit: params?.limit || 10,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Failed to fetch recently viewed products:", error);
    throw error;
  }
};
