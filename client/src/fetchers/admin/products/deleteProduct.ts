import { protectedApi } from "../../../api/axios";
import type { DeleteProductResponse } from "./types";

export const deleteProduct = async (
  id: string
): Promise<DeleteProductResponse> => {
  try {
    const response = await protectedApi.delete<DeleteProductResponse>(
      `/admin/products/${id}`
    );
    return response.data;
  } catch (error) {
    console.error(`Failed to delete product ${id}:`, error);
    throw error;
  }
};
