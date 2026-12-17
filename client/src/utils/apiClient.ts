import type { ApiErrorResponse } from '../types/api';
import { API_MESSAGES, API_URL } from './apiConstants';

// Error con el código de estado y el mensaje que devolvió la API.
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  token?: string | null;
}

const isApiErrorResponse = (value: unknown): value is ApiErrorResponse =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Record<string, unknown>).message === 'string';

// Hace una petición a la API propia y devuelve el JSON ya tipado. Si la API
// responde con un error, lanza ApiError con el mensaje del servidor.
export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, token }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  let response: Response;

  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, API_MESSAGES.CONNECTION_ERROR);
  }

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      isApiErrorResponse(data) ? data.message : API_MESSAGES.GENERIC_ERROR,
    );
  }

  return data as T;
}

export const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : API_MESSAGES.GENERIC_ERROR;
