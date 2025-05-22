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

interface Image {
  id: string;
  originalPath: string;
  previewPath: string;
  fileSize: number;
}

export interface CartResponse {
  ok: boolean;
  code: number;
  message: string;
  data: CartItem[];
}

export interface AddToCartPayload {
  productId: string;
  quantity: number;
}

export interface AddToCartResponse {
  ok: boolean;
  code: number;
  message: string;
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

export interface UpdateCartResponse {
  ok: boolean;
  code: number;
  message: string;
  data: UpdateCartResponseItem[];
}

export interface RemoveFromCartResponse {
  ok: boolean;
  code: number;
  message: string;
  data: {
    message: string;
  };
}

export interface ClearCartResponse {
  ok: boolean;
  code: number;
  message: string;
  data: {
    message: string;
  };
}
