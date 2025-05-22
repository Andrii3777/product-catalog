import { protectedApi } from "../../api/axios";
import type { GetOrderResponse } from "./types";

export const getOrder = async (orderId: string): Promise<GetOrderResponse> => {
  try {
    const response = await protectedApi.get<GetOrderResponse>(
      `/orders/${orderId}`
    );
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch order ${orderId}:`, error);
    throw error;
  }
};
