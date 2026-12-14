// Constantes y mensajes de la API en un solo lugar.

export const MIN_PASSWORD_LENGTH = 8;
export const SALT_ROUNDS = 10;
export const JWT_EXPIRES_IN = '7d';
export const DB_MAX_POOL_SIZE = 10;

export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 30;
export const NOTE_MAX_LENGTH = 500;
export const TITLE_MAX_LENGTH = 300;
export const FORMULA_MAX_LENGTH = 100;
export const IUPAC_MAX_LENGTH = 2000;

export const PUBCHEM_IMAGE_PREFIX = 'https://pubchem.ncbi.nlm.nih.gov/';

export const SIGNIN_LIMIT = { windowMs: 15 * 60 * 1000, limit: 10 };
export const SIGNUP_LIMIT = { windowMs: 60 * 60 * 1000, limit: 20 };

export const STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const MESSAGES = {
  SERVER_STARTED: 'Servidor de ChemExplorer escuchando en el puerto',
  DB_CONNECTED: 'Conectado a MongoDB',
  DB_CONNECTION_FAILED: 'No se pudo conectar con MongoDB',
  HEALTH_OK: 'ok',

  REQUIRED_AUTH_FIELDS: 'Los campos email y password son obligatorios',
  REQUIRED_SIGNUP_FIELDS: 'Los campos name, email y password son obligatorios',
  FIELDS_MUST_BE_TEXT: 'Los campos name, email y password deben ser texto',
  INVALID_EMAIL: 'El correo electrónico no es válido',
  PASSWORD_TOO_SHORT: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`,
  NAME_LENGTH: `El nombre debe tener entre ${NAME_MIN_LENGTH} y ${NAME_MAX_LENGTH} caracteres`,
  EMAIL_TAKEN: 'Ese correo electrónico ya está registrado',
  WRONG_CREDENTIALS: 'Correo electrónico o contraseña incorrectos',
  AUTH_REQUIRED: 'Se requiere autorización',
  USER_NOT_FOUND: 'No se encontró la persona usuaria',

  REQUIRED_FAVORITE_FIELDS: 'Los campos cid, title e imageUrl son obligatorios',
  INVALID_CID: 'El CID debe ser un número entero positivo',
  INVALID_IMAGE_URL: 'La imagen debe ser una dirección de PubChem',
  NOTE_MUST_BE_TEXT: 'La nota debe ser texto',
  NOTE_TOO_LONG: `La nota no puede tener más de ${NOTE_MAX_LENGTH} caracteres`,
  INVALID_ID: 'El identificador no es válido',
  FAVORITE_EXISTS: 'Ya guardaste este compuesto',
  FAVORITE_NOT_FOUND: 'No se encontró ningún compuesto guardado con ese id',
  FAVORITE_FORBIDDEN: 'No puedes modificar los compuestos de otra persona',

  INVALID_DATA: 'Los datos enviados no son válidos',
  INVALID_JSON: 'El cuerpo de la petición no es un JSON válido',
  ROUTE_NOT_FOUND: 'Recurso solicitado no encontrado',
  SERVER_ERROR: 'Ha ocurrido un error en el servidor',
  TOO_MANY_SIGNINS:
    'Demasiados intentos de inicio de sesión. Inténtalo de nuevo más tarde.',
  TOO_MANY_SIGNUPS:
    'Demasiados registros desde esta dirección. Inténtalo de nuevo más tarde.',
} as const;
