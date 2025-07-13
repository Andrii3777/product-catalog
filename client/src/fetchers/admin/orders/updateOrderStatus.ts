import { protectedApi } from "../../../api/axios";
import type { UpdateOrderStatusResponse } from "./types";

export const updateOrderStatus = async (
  orderId: string,
  status: string
): Promise<UpdateOrderStatusResponse> => {
  console.log("status: ", status);

  const response = await protectedApi.patch<UpdateOrderStatusResponse>(
    `/admin/orders/${orderId}/status`,
    { status }
  );
  return response.data;
};
