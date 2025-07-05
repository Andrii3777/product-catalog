import type { BaseResponse } from "../../types";
import type { Category } from "../../categories/types";

export interface CreateCategoryPayload {
  name: string;
  parentId?: string;
}

export interface CreateCategoryResponse extends BaseResponse {
  data: Category;
}

export interface UpdateCategoryPayload {
  name?: string;
  parentId?: string | null; // null to remove parent
}

export interface UpdateCategoryResponse extends BaseResponse {
  data: Category;
}

export interface DeleteCategoryResponse extends BaseResponse {
  data: null;
}

export interface CategoriesTreeResponse extends BaseResponse {
  data: Category[];
}
