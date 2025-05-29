import { protectedApi } from "../../../api/axios";
import type { CreateProductPayload, CreateProductResponse } from "./types";

export const createProduct = async (
  payload: CreateProductPayload
): Promise<CreateProductResponse> => {
  try {
    const response = await protectedApi.post<CreateProductResponse>(
      "/admin/products",
      payload
    );
    return response.data;
  } catch (error) {
    console.error("Failed to create product:", error);
    throw error;
  }
};
