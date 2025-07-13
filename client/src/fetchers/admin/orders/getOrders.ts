import { protectedApi } from "../../../api/axios";
import type { GetAdminOrdersResponse } from "./types";

export const getAdminOrders = async (): Promise<GetAdminOrdersResponse> => {
  const response = await protectedApi.get<GetAdminOrdersResponse>(
    "/admin/orders"
  );
  return response.data;
};
