import { protectedApi } from "../../../api/axios";
import type { CategoriesTreeResponse } from "./types";

export const getFlatCategories = async (): Promise<CategoriesTreeResponse> => {
  try {
    const response = await protectedApi.get<CategoriesTreeResponse>(
      "/admin/categories/flat"
    );

    return response.data;
  } catch (error) {
    console.error("Failed to fetch flat categories tree:", error);
    throw error;
  }
};
