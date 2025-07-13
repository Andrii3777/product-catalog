import { protectedApi } from "../../../api/axios";
import type { DeleteProductResponse } from "./types";

export const deleteProduct = async (
  id: string
): Promise<DeleteProductResponse> => {
  const response = await protectedApi.delete<DeleteProductResponse>(
    `/admin/products/${id}`
  );
  return response.data;
};
