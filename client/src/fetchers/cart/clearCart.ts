import { protectedApi } from "../../api/axios";
import type { ClearCartResponse } from "./types";

export const clearCart = async (): Promise<ClearCartResponse> => {
  const response = await protectedApi.delete<ClearCartResponse>("/cart/clear");
  return response.data;
};
