import { api } from "../../api/axios";
import type { CategoriesResponse } from "./types";

/**
 * Fetches the hierarchical tree of all categories
 * @returns Promise with categories data
 * @throws {AxiosError} When request fails
 */
export const getCategories = async (): Promise<CategoriesResponse> => {
  const response = await api.get<CategoriesResponse>("/categories");
  return response.data;
};
