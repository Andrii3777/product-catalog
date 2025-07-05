import type { BaseResponse, Image } from "../types";

export interface CartItem {
  id: string;
  quantity: number;
  product: {
    id: string;
    title: string;
    price: number;
    images: Image[];
    createdAt: string;
    updatedAt: string;
  };
  createdAt: string;
}

export interface CartResponse extends BaseResponse {
  data: CartItem[];
}

export interface AddToCartPayload {
  productId: string;
  quantity: number;
}

export interface AddToCartResponse extends BaseResponse {
  data: CartItem;
}

export interface UpdateCartItem {
  productId: string;
  quantity: number;
}

export interface UpdateCartPayload {
  items: UpdateCartItem[];
}

export interface UpdateCartResponseItem {
  productId: string;
  success: boolean;
  message: string;
}

export interface UpdateCartResponse extends BaseResponse {
  data: UpdateCartResponseItem[];
}

export interface RemoveFromCartResponse extends BaseResponse {
  data: {
    message: string;
  };
}

export interface ClearCartResponse extends BaseResponse {
  data: {
    message: string;
  };
}
