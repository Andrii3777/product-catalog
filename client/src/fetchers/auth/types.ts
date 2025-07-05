import type { BaseResponse } from "../types";

export interface AuthResponse extends BaseResponse {
  data: {
    userId: string;
    email: string;
    role: string;
  };
}

export interface LoginData {
  email: string;
  password: string;
}

export interface SignupData extends LoginData {
  name: string;
}
