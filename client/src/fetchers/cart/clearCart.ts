import { protectedApi } from "../../api/axios";
import type { ClearCartResponse } from "./types";

export const clearCart = async (): Promise<ClearCartResponse> => {
  try {
    const response = await protectedApi.delete<ClearCartResponse>(
      "/cart/clear"
    );
    return response.data;
  } catch (error) {
    console.error("Failed to clear cart:", error);
    throw error;
  }
};
