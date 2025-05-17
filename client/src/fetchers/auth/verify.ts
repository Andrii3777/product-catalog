import { api } from "../../api/axios";
import type { AuthResponse } from "./types";

export const verifyAuth = async (): Promise<AuthResponse> => {
  try {
    const response = await api.get<AuthResponse>("/auth/verify");
    return response.data;
  } catch (error) {
    console.error("Auth verification failed:", error);
    throw error;
  }
};
