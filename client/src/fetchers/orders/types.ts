import type { BaseResponse } from "../types";
import type { Product } from "../products/types";

export interface OrderItem {
  id: string;
  productTitle: string;
  productPrice: number;
  quantity: number;
  totalPrice: number;
  product: Product;
}

export interface Order {
  id: string;
  deliveryAddress: string;
  contactPhone: string;
  status: string;
  createdAt: string;
  items: OrderItem[];
}

export interface CreateOrderPayload {
  cartItemIds: string[];
  deliveryAddress: string;
  contactPhone: string;
}

export interface CreateOrderResponse extends BaseResponse {
  data: Order;
}

export interface GetOrderResponse extends BaseResponse {
  data: Order;
}

export interface GetOrdersResponse extends BaseResponse {
  data: Order[];
}
