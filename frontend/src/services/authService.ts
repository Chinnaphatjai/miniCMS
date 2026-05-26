import apiClient from './apiClient';
import type { UserDto } from '../store/AuthContext';
import type { LoginRequest } from '../pages/LoginPage';
import type { RegisterRequest } from '../pages/RegisterPage';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserDto;
}

export const authService = {
  login: async (request: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', request);
    return response.data;
  },

  register: async (request: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/register', request);
    return response.data;
  },

  refreshToken: async (token: string): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/refresh', { token });
    return response.data;
  },

  logout: async (token: string): Promise<void> => {
    await apiClient.post('/auth/logout', { token });
  },

  getMe: async (): Promise<UserDto> => {
    const response = await apiClient.get<UserDto>('/auth/me');
    return response.data;
  }
};
export default authService;
