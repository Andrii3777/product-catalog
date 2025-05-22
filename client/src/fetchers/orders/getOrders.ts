import { protectedApi } from "../../api/axios";
import type { GetOrdersResponse } from "./types";

export const getOrders = async (): Promise<GetOrdersResponse> => {
  try {
    const response = await protectedApi.get<GetOrdersResponse>("/orders");
    return response.data;
  } catch (error) {
    console.error("Failed to fetch user orders:", error);
    throw error;
  }
};
