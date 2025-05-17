import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { formatResponse } from 'src/utils/response.util';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  logger = new Logger();

  constructor() {}

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    let message = exception.message;

    if (exception instanceof BadRequestException) {
      const exceptionResponse = exception.getResponse();

      if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse['message']
      ) {
        if (Array.isArray(exceptionResponse['message'])) {
          message = exceptionResponse['message'].join(', ');
        } else if (typeof exceptionResponse['message'] === 'string') {
          message = exceptionResponse['message'];
        }
      }
    }

    this.logger.error(
      `${request.method} ${request.originalUrl} ${status} error: ${message}`,
    );

    response.status(status).json(formatResponse(false, status, message, null));
  }
}
