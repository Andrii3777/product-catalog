import type { BaseResponse, UserInfo, ProductInfo } from "../types";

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

export interface CreateFeedbackResponse extends BaseResponse {
  data: Feedback;
}
