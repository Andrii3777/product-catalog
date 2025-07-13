import { protectedApi } from "../../api/axios";
import type { CreateOrderPayload, CreateOrderResponse } from "./types";

export const createOrder = async (
  payload: CreateOrderPayload
): Promise<CreateOrderResponse> => {
  if (!payload.contactPhone.match(/^\+[1-9]\d{7,14}$/)) {
    throw new Error("Invalid phone number format");
  }

  const response = await protectedApi.post<CreateOrderResponse>(
    "/orders",
    payload
  );
  return response.data;
};
