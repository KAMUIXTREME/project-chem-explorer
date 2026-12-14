import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { MESSAGES, STATUS } from '../utils/constants.js';

type AppError = Error & { statusCode?: number; status?: number; type?: string };

export const notFoundHandler = (_req: Request, res: Response): void => {
  res.status(STATUS.NOT_FOUND).send({ message: MESSAGES.ROUTE_NOT_FOUND });
};

// Traduce cualquier error a un código de estado y un mensaje seguro.
const toResponse = (err: AppError): { statusCode: number; message: string } => {
  if (err instanceof mongoose.Error.ValidationError) {
    const firstError = Object.values(err.errors)[0];
    const isCustomMessage = firstError?.kind === 'user defined';

    return {
      statusCode: STATUS.BAD_REQUEST,
      message: isCustomMessage ? firstError.message : MESSAGES.INVALID_DATA,
    };
  }

  if (err instanceof mongoose.Error.CastError) {
    return { statusCode: STATUS.BAD_REQUEST, message: MESSAGES.INVALID_ID };
  }

  if (err instanceof mongoose.mongo.MongoServerError && err.code === 11000) {
    return { statusCode: STATUS.CONFLICT, message: MESSAGES.INVALID_DATA };
  }

  // express.json() marca así un cuerpo que no es JSON válido.
  if (err.type === 'entity.parse.failed') {
    return { statusCode: STATUS.BAD_REQUEST, message: MESSAGES.INVALID_JSON };
  }

  const statusCode =
    err.statusCode ?? err.status ?? STATUS.INTERNAL_SERVER_ERROR;

  // Los errores 500 nunca muestran el mensaje original ni la traza.
  return {
    statusCode,
    message:
      statusCode >= STATUS.INTERNAL_SERVER_ERROR
        ? MESSAGES.SERVER_ERROR
        : err.message,
  };
};

// Único lugar donde se responden los errores de toda la API.
export const errorHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const { statusCode, message } = toResponse(err);

  if (statusCode >= STATUS.INTERNAL_SERVER_ERROR) {
    console.error(err);
  }

  res.status(statusCode).send({ message });
};
