import { protectedApi } from "../../../api/axios";
import type { CategoriesTreeResponse } from "./types";

export const getFlatCategories = async (): Promise<CategoriesTreeResponse> => {
  const response = await protectedApi.get<CategoriesTreeResponse>(
    "/admin/categories/flat"
  );

  return response.data;
};
