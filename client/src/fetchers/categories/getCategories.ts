import { api } from "../../api/axios"; // Import the base api instance
import type { CategoriesResponse } from "./types";

/**
 * Fetches the hierarchical tree of all categories
 * @returns Promise with categories data
 * @throws {AxiosError} When request fails
 */
export const getCategories = async (): Promise<CategoriesResponse> => {
  try {
    const response = await api.get<CategoriesResponse>("/categories");
    return response.data;
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    throw error;
  }
};
