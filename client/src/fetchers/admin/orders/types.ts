import type { Product } from "../../products";

export interface OrderUser {
  id: string;
  email: string;
  name: string;
}

export interface OrderItem {
  id: string;
  productTitle: string;
  productPrice: number;
  quantity: number;
  totalPrice: number;
  product?: Product;
}

export interface AdminOrder {
  id: string;
  deliveryAddress: string;
  contactPhone: string;
  status: string;
  createdAt: string;
  user: OrderUser;
  items: OrderItem[];
}

export interface GetAdminOrdersResponse {
  ok: boolean;
  code: number;
  message: string;
  data: AdminOrder[];
}

export interface UpdateOrderStatusPayload {
  status: string;
}

export interface UpdateOrderStatusResponse {
  ok: boolean;
  code: number;
  message: string;
  data: {
    id: string;
    deliveryAddress: string;
    contactPhone: string;
    status: string;
    createdAt: string;
  };
}
