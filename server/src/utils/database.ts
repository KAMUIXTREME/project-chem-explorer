import mongoose from 'mongoose';
import { MONGODB_URI } from '../config.js';
import { DB_MAX_POOL_SIZE, MESSAGES } from './constants.js';

let pendingConnection: Promise<typeof mongoose> | null = null;

// Cada instancia (local o serverless en Vercel) reutiliza una sola conexión
// con la base de datos y reintenta si un intento previo falló o se cerró.
const connectDatabase = async (uri: string = MONGODB_URI): Promise<void> => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!pendingConnection) {
    pendingConnection = mongoose
      .connect(uri, {
        maxPoolSize: DB_MAX_POOL_SIZE,
        serverSelectionTimeoutMS: 8000,
      })
      .then((conn) => {
        console.log(MESSAGES.DB_CONNECTED);
        return conn;
      })
      .finally(() => {
        pendingConnection = null;
      });
  }

  await pendingConnection;
};

export default connectDatabase;
