import { protectedApi } from "../../api/axios";
import type { CartResponse } from "./types";

export const getCart = async (): Promise<CartResponse> => {
  try {
    const response = await protectedApi.get<CartResponse>("/cart");
    return response.data;
  } catch (error) {
    console.error("Failed to fetch cart:", error);
    throw error;
  }
};
