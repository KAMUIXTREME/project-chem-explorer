import mongoose from 'mongoose';
import { MONGODB_URI } from '../config.js';
import { DB_MAX_POOL_SIZE, MESSAGES } from './constants.js';

// Cada instancia (local o serverless en Vercel) abre como máximo
// DB_MAX_POOL_SIZE conexiones con la base de datos.
const connectDatabase = async (uri: string = MONGODB_URI): Promise<void> => {
  await mongoose.connect(uri, { maxPoolSize: DB_MAX_POOL_SIZE });
  console.log(MESSAGES.DB_CONNECTED);
};

export default connectDatabase;
