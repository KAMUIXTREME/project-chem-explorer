// Constantes y mensajes de la conexión con la API propia.

// La dirección sale siempre de la variable de entorno VITE_API_URL.
export const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export const TOKEN_STORAGE_KEY = 'chem-explorer:jwt';
export const NOTIFICATION_DURATION_MS = 4000;
export const NOTE_MAX_LENGTH = 500;
export const MIN_PASSWORD_LENGTH = 8;

export const API_MESSAGES = {
  CONNECTION_ERROR:
    'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',
  GENERIC_ERROR: 'Algo salió mal. Inténtalo de nuevo más tarde.',
  SIGNUP_SUCCESS: '¡Listo! Tu cuenta se creó. Ahora inicia sesión.',
  SIGNIN_SUCCESS: 'Sesión iniciada. ¡Hola, ',
  SIGNOUT_SUCCESS: 'Cerraste sesión. ¡Hasta pronto!',
  SIGNIN_REQUIRED: 'Inicia sesión para guardar compuestos en tu lista.',
  SESSION_EXPIRED: 'Tu sesión caducó. Inicia sesión de nuevo.',
  FAVORITE_SAVED: 'se guardó en Mis compuestos.',
  FAVORITE_REMOVED: 'se quitó de Mis compuestos.',
  NOTE_SAVED: 'Nota guardada.',
  FAVORITES_ERROR: 'No se pudieron cargar tus compuestos guardados.',
} as const;
