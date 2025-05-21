import { protectedApi } from "../../api/axios";
import type { UpdateCartPayload, UpdateCartResponse } from "./types";

export const updateCart = async (
  payload: UpdateCartPayload
): Promise<UpdateCartResponse> => {
  try {
    const response = await protectedApi.post<UpdateCartResponse>(
      "/cart/update",
      payload
    );
    return response.data;
  } catch (error) {
    console.error("Failed to update cart:", error);
    throw error;
  }
};
