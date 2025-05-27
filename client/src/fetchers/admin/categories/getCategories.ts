import { protectedApi } from "../../../api/axios";
import type { CategoriesTreeResponse } from "./types";

export const getCategories = async (): Promise<CategoriesTreeResponse> => {
  try {
    const response = await protectedApi.get<CategoriesTreeResponse>(
      "/admin/categories"
    );

    return response.data;
  } catch (error) {
    console.error("Failed to fetch categories tree:", error);
    throw error;
  }
};
