import { api } from "../../api/axios";
import type { AuthResponse, SignupData } from "./types";

export const signup = async (data: SignupData): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/signup", data);
  return response.data;
};
