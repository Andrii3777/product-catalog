import { protectedApi } from "../../../api/axios";
import type { RecommendProductResponse } from "./types";

export const unrecommendProduct = async (
  id: string
): Promise<RecommendProductResponse> => {
  const response = await protectedApi.delete<RecommendProductResponse>(
    `/admin/products/${id}/recommend`
  );
  return response.data;
};
