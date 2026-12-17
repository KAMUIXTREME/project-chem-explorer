// Tipos de las respuestas de la API propia (carpeta server).
import type { Compound } from './compound';

export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
}

export interface SigninData {
  email: string;
  password: string;
}

export interface AuthTokenResponse {
  token: string;
}

export interface Favorite extends Compound {
  _id: string;
  note: string;
  owner: string;
  createdAt: string;
}

export interface ApiErrorResponse {
  message: string;
}

export type NotificationType = 'success' | 'error' | 'info';

export interface NotificationData {
  id: number;
  type: NotificationType;
  text: string;
}
