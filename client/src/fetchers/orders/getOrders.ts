import { protectedApi } from "../../api/axios";
import type { GetOrdersResponse } from "./types";

export const getOrders = async (): Promise<GetOrdersResponse> => {
  const response = await protectedApi.get<GetOrdersResponse>("/orders");
  return response.data;
};
