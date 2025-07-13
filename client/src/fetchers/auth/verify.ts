import { api } from "../../api/axios";
import type { AuthResponse } from "./types";

export const verifyAuth = async (): Promise<AuthResponse> => {
  const response = await api.get<AuthResponse>("/auth/verify");
  return response.data;
};
