import { protectedApi } from "../../../api/axios";
import type { RecommendProductResponse } from "./types";

export const recommendProduct = async (
  id: string
): Promise<RecommendProductResponse> => {
  try {
    const response = await protectedApi.post<RecommendProductResponse>(
      `/admin/products/${id}/recommend`
    );
    return response.data;
  } catch (error) {
    console.error(`Failed to recommend product ${id}:`, error);
    throw error;
  }
};
