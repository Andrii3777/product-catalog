import type { Product } from "../products";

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

export interface CreateOrderResponse {
  ok: boolean;
  code: number;
  message: string;
  data: Order;
}

export interface GetOrderResponse {
  ok: boolean;
  code: number;
  message: string;
  data: Order;
}

export interface GetOrdersResponse {
  ok: boolean;
  code: number;
  message: string;
  data: Order[];
}
