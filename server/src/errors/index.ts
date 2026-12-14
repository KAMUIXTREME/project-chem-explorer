import HttpError from './http-error.js';
import { STATUS } from '../utils/constants.js';

export class BadRequestError extends HttpError {
  constructor(message: string) {
    super(STATUS.BAD_REQUEST, message);
  }
}

export class UnauthorizedError extends HttpError {
  constructor(message: string) {
    super(STATUS.UNAUTHORIZED, message);
  }
}

export class ForbiddenError extends HttpError {
  constructor(message: string) {
    super(STATUS.FORBIDDEN, message);
  }
}

export class NotFoundError extends HttpError {
  constructor(message: string) {
    super(STATUS.NOT_FOUND, message);
  }
}

export class ConflictError extends HttpError {
  constructor(message: string) {
    super(STATUS.CONFLICT, message);
  }
}

export { HttpError };
