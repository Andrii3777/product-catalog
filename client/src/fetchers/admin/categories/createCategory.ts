import { protectedApi } from "../../../api/axios";
import type { CreateCategoryPayload, CreateCategoryResponse } from "./types";

export const createCategory = async (
  payload: CreateCategoryPayload
): Promise<CreateCategoryResponse> => {
  const response = await protectedApi.post<CreateCategoryResponse>(
    "/admin/categories",
    payload
  );
  return response.data;
};
