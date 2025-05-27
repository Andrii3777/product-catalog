import { protectedApi } from "../../../api/axios";
import type { GetAdminOrdersResponse } from "./types";

export const getAdminOrders = async (): Promise<GetAdminOrdersResponse> => {
  try {
    const response = await protectedApi.get<GetAdminOrdersResponse>(
      "/admin/orders"
    );
    return response.data;
  } catch (error) {
    console.error("Failed to fetch admin orders:", error);
    throw error;
  }
};
