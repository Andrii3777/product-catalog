import { protectedApi } from "../../../api/axios";
import type { GetProductsResponse } from "./types";

export const getAdminProducts = async (
  page: number = 1,
  limit: number = 10
): Promise<GetProductsResponse> => {
  try {
    const response = await protectedApi.get<GetProductsResponse>(
      "/admin/products",
      {
        params: { page, limit },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Failed to fetch admin products:", error);
    throw error;
  }
};
