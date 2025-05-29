export interface AuthResponse {
  status: boolean;
  statusCode: number;
  message: string;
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
