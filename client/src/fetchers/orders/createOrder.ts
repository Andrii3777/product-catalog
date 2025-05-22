import { protectedApi } from "../../api/axios";
import type { CreateOrderPayload, CreateOrderResponse } from "./types";

export const createOrder = async (
  payload: CreateOrderPayload
): Promise<CreateOrderResponse> => {
  try {
    const response = await protectedApi.post<CreateOrderResponse>(
      "/orders",
      payload
    );
    return response.data;
  } catch (error) {
    console.error("Failed to create order:", error);
    throw error;
  }
};
