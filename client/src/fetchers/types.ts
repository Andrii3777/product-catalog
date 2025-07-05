export interface BaseResponse {
  ok: boolean;
  code: number;
  message: string;
}

export interface Image {
  id: string;
  originalPath: string;
  previewPath: string;
  fileSize: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UserInfo {
  id: string;
  email: string;
  name: string;
}

export interface ProductInfo {
  id: string;
  title: string;
}
