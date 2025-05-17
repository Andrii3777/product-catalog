export interface AuthResponse {
  ok: boolean;
  code: number;
  message: string;
  data: {
    userId: string;
  } | null;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface SignupData extends LoginData {
  name: string;
}
