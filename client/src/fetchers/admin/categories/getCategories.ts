import { protectedApi } from "../../../api/axios";
import type { CategoriesTreeResponse } from "./types";

export const getCategories = async (): Promise<CategoriesTreeResponse> => {
  const response = await protectedApi.get<CategoriesTreeResponse>(
    "/admin/categories"
  );

  return response.data;
};
