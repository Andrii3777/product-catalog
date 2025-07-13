import { protectedApi } from "../../api/axios";
import type { AddToCartPayload, AddToCartResponse } from "./types";

export const addToCart = async (
  payload: AddToCartPayload
): Promise<AddToCartResponse> => {
  const response = await protectedApi.post<AddToCartResponse>(
    "/cart/add",
    payload
  );
  return response.data;
};
