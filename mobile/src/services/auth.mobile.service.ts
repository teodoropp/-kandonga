import { ApiClient } from "./api.client";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "OPERATOR";
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export class AuthMobileService {
  static async login(email: string, password: string): Promise<AuthResponse> {
    const data = await ApiClient.post<AuthResponse>("/auth/login", { email, password });
    if (data.token) {
      await ApiClient.setAuthToken(data.token);
    }
    return data;
  }

  static async register(name: string, email: string, password: string): Promise<{ message: string; user: UserProfile }> {
    return ApiClient.post("/auth/register", { name, email, password });
  }

  static async getProfile(): Promise<UserProfile> {
    return ApiClient.get<UserProfile>("/auth/me");
  }

  static async logout(): Promise<void> {
    await ApiClient.clearAuthToken();
  }
}
