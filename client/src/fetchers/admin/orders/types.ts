import type { BaseResponse, UserInfo } from "../../types";
import type { Product } from "../../products/types";

export interface AdminOrderItem {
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
  user: UserInfo;
  items: AdminOrderItem[];
}

export interface GetAdminOrdersResponse extends BaseResponse {
  data: AdminOrder[];
}

export interface UpdateOrderStatusPayload {
  status: string;
}

export interface UpdateOrderStatusResponse extends BaseResponse {
  data: {
    id: string;
    deliveryAddress: string;
    contactPhone: string;
    status: string;
    createdAt: string;
  };
}
