import apiClient from './apiClient';
import type { UserDto } from '../store/AuthContext';

export interface UpdateUserRequest {
  displayName?: string;
  email?: string;
  avatarUrl?: string;
}

export const userService = {
  getUsers: async (): Promise<UserDto[]> => {
    const response = await apiClient.get<UserDto[]>('/users');
    return response.data;
  },

  getUser: async (id: string): Promise<UserDto> => {
    const response = await apiClient.get<UserDto>(`/users/${id}`);
    return response.data;
  },

  updateUser: async (id: string, request: UpdateUserRequest): Promise<UserDto> => {
    const response = await apiClient.put<UserDto>(`/users/${id}`, request);
    return response.data;
  },

  deleteUser: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  }
};
export default userService;
