import { api } from "../../api/axios";
import type { AuthResponse, LoginData } from "./types";

export const login = async (data: LoginData): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/login", data);
  return response.data;
};
