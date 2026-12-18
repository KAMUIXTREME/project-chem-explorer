import express from 'express';
import cors from 'cors';
import { CLIENT_ORIGINS, IS_TEST, PORT } from './config.js';
import connectDatabase from './utils/database.js';
import router from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import { MESSAGES } from './utils/constants.js';

const app = express();

// En Vercel las peticiones llegan a través de un proxy: así Express (y los
// limitadores) ven la IP real de quien pide.
app.set('trust proxy', 1);

app.disable('x-powered-by');
app.use(cors({ origin: CLIENT_ORIGINS }));
app.use(express.json({ limit: '10kb' }));

app.use(router);
app.use(notFoundHandler);
app.use(errorHandler);

if (!IS_TEST && !process.env.VERCEL) {
  connectDatabase().catch((err: unknown) => {
    console.error(MESSAGES.DB_CONNECTION_FAILED, err);
  });

  app.listen(PORT, () => {
    console.log(`${MESSAGES.SERVER_STARTED} ${PORT}`);
  });
}

export default app;
