import { protectedApi } from "../../api/axios";
import type { RemoveFromCartResponse } from "./types";

export const removeFromCart = async (
  productId: string
): Promise<RemoveFromCartResponse> => {
  try {
    const response = await protectedApi.delete<RemoveFromCartResponse>(
      `/cart/remove/${productId}`
    );
    return response.data;
  } catch (error) {
    console.error("Failed to remove item from cart:", error);
    throw error;
  }
};
