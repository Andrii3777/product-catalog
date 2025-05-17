import { api } from "../../api/axios";
import type { AuthResponse } from "./types";

export const logout = async (): Promise<AuthResponse> => {
  try {
    const response = await api.get<AuthResponse>("/auth/logout");
    return response.data;
  } catch (error) {
    console.error("Logout failed:", error);
    throw error;
  }
};
