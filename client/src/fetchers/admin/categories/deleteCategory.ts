import { protectedApi } from "../../../api/axios";
import type { DeleteCategoryResponse } from "./types";

export const deleteCategory = async (
  id: string
): Promise<DeleteCategoryResponse> => {
  try {
    const response = await protectedApi.delete<DeleteCategoryResponse>(
      `/admin/categories/${id}`
    );
    return response.data;
  } catch (error) {
    console.error(`Failed to delete category ${id}:`, error);
    throw error;
  }
};
