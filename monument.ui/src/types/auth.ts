// src/types/auth.ts

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  role: 'admin' | 'user';
}

export interface UserProfile {
  id: string;
  username: string;
  role: string;
  isActive: boolean;
}