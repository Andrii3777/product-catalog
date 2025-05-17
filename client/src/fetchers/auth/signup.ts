import { api } from "../../api/axios";
import type { AuthResponse, SignupData } from "./types";

export const signup = async (data: SignupData): Promise<AuthResponse> => {
  try {
    const response = await api.post<AuthResponse>("/auth/signup", data);
    return response.data;
  } catch (error) {
    console.error("Signup failed:", error);
    throw error;
  }
};
