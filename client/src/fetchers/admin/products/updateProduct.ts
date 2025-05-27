import { protectedApi } from "../../../api/axios";
import type { UpdateProductPayload, UpdateProductResponse } from "./types";

export const updateProduct = async (
  id: string,
  payload: UpdateProductPayload
): Promise<UpdateProductResponse> => {
  try {
    const response = await protectedApi.patch<UpdateProductResponse>(
      `/admin/products/${id}`,
      payload
    );
    return response.data;
  } catch (error) {
    console.error(`Failed to update product ${id}:`, error);
    throw error;
  }
};
