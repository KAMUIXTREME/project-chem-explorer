// Registro e inicio de sesión: las dos rutas de la API que no piden token.
import type {
  AuthTokenResponse,
  SigninData,
  SignupData,
  User,
} from '../types/api';
import { apiRequest } from './apiClient';

export const register = (data: SignupData): Promise<User> =>
  apiRequest<User>('/signup', { method: 'POST', body: data });

export const authorize = (data: SigninData): Promise<AuthTokenResponse> =>
  apiRequest<AuthTokenResponse>('/signin', { method: 'POST', body: data });
