import 'dotenv/config';

const NODE_ENV = process.env.NODE_ENV ?? 'development';

export const IS_PRODUCTION = NODE_ENV === 'production';
export const IS_TEST = NODE_ENV === 'test';

// Valores para desarrollo local: así `npm run dev` arranca aunque falte el
// archivo .env. En producción no hay valores por defecto: si falta una
// variable, el servidor se detiene con un mensaje claro.
const DEVELOPMENT_DEFAULTS: Record<string, string> = {
  MONGODB_URI: 'mongodb://127.0.0.1:27017/chemexplorer',
  JWT_SECRET: 'dev-secret-solo-para-desarrollo',
  CLIENT_ORIGIN: 'http://localhost:3000,http://localhost:5173',
};

const readEnv = (name: string): string => {
  const value =
    process.env[name] ??
    (IS_PRODUCTION ? undefined : DEVELOPMENT_DEFAULTS[name]);

  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}`);
  }

  return value;
};

export const PORT = Number(process.env.PORT ?? 3001);
export const MONGODB_URI = readEnv('MONGODB_URI');
export const JWT_SECRET = readEnv('JWT_SECRET');

// Puede haber varios orígenes separados por comas (por ejemplo, el dominio de
// Vercel y localhost mientras se desarrolla).
export const CLIENT_ORIGINS = readEnv('CLIENT_ORIGIN')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);
