import type { Category } from "../../categories";

export interface CreateCategoryPayload {
  name: string;
  parentId?: string;
}

export interface CreateCategoryResponse {
  ok: boolean;
  code: number;
  message: string;
  data: Category;
}

export interface UpdateCategoryPayload {
  name?: string;
  parentId?: string | null; // null to remove parent
}

export interface UpdateCategoryResponse {
  ok: boolean;
  code: number;
  message: string;
  data: Category;
}

export interface DeleteCategoryResponse {
  ok: boolean;
  code: number;
  message: string;
  data: null;
}

export interface CategoriesTreeResponse {
  ok: boolean;
  code: number;
  message: string;
  data: Category[];
}
