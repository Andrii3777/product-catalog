import { protectedApi } from "../../api/axios";
import type { RemoveFromCartResponse } from "./types";

export const removeFromCart = async (
  productId: string
): Promise<RemoveFromCartResponse> => {
  const response = await protectedApi.delete<RemoveFromCartResponse>(
    `/cart/remove/${productId}`
  );
  return response.data;
};
