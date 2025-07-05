import type { BaseResponse } from "../types";

export interface Category {
  id: string;
  name: string;
  children: Category[];
  parentId: string | null;
  createdAt: string;
}

export interface CategoriesResponse extends BaseResponse {
  data: Category[];
}

export interface CategoryInfo {
  id: string;
  name: string;
}
