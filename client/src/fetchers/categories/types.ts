export interface Category {
  id: string;
  name: string;
  children: Category[];
  parentId: string | null;
  createdAt: string;
}

export interface CategoriesResponse {
  ok: boolean;
  code: number;
  message: string;
  data: Category[];
}
