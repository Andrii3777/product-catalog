import { protectedApi } from "../../api/axios";
import type { GetOrderResponse } from "./types";

export const getOrder = async (orderId: string): Promise<GetOrderResponse> => {
  const response = await protectedApi.get<GetOrderResponse>(
    `/orders/${orderId}`
  );
  return response.data;
};
