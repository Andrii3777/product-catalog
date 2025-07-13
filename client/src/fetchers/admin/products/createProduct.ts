import { protectedApi } from "../../../api/axios";
import type { CreateProductPayload, CreateProductResponse } from "./types";

export const createProduct = async (
  payload: CreateProductPayload
): Promise<CreateProductResponse> => {
  const response = await protectedApi.post<CreateProductResponse>(
    "/admin/products",
    payload
  );
  return response.data;
};
