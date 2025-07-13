import { protectedApi } from "../../api/axios";
import type { CartResponse } from "./types";

export const getCart = async (): Promise<CartResponse> => {
  const response = await protectedApi.get<CartResponse>("/cart");
  return response.data;
};
