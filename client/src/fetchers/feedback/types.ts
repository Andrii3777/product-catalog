export interface UserInfo {
  id: string;
  email: string;
  name: string;
}

export interface ProductInfo {
  id: string;
  title: string;
}

export interface Feedback {
  id: string;
  rating: number;
  message: string;
  createdAt: string;
  user: UserInfo;
  product: ProductInfo;
}

export interface CreateFeedbackPayload {
  productId: string;
  rating: number;
  message: string;
}

export interface CreateFeedbackResponse {
  ok: boolean;
  code: number;
  message: string;
  data: Feedback;
}
