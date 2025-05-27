export interface Category {
  id: string;
  name: string;
  children: Category[];
  parent?: {
    id: string;
    name: string;
  };
  createdAt: string;
}

export interface CategoriesResponse {
  ok: boolean;
  code: number;
  message: string;
  data: Category[];
}
