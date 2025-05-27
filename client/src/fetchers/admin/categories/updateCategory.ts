import { protectedApi } from "../../../api/axios";
import type { UpdateCategoryPayload, UpdateCategoryResponse } from "./types";

export const updateCategory = async (
  id: string,
  payload: UpdateCategoryPayload
): Promise<UpdateCategoryResponse> => {
  try {
    const response = await protectedApi.patch<UpdateCategoryResponse>(
      `/admin/categories/${id}`,
      payload
    );
    return response.data;
  } catch (error) {
    console.error(`Failed to update category ${id}:`, error);
    throw error;
  }
};
