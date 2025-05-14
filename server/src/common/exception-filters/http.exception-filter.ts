import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { formatResponse } from 'src/utils/response.util';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  logger = new Logger();

  constructor() {}

  catch(exception: HttpException, host: ArgumentsHost) {
    console.error('Error: ', exception);

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status = exception.getStatus();
    this.logger.error(
      `HTTP EXCEPTION FILTER: ${request.method} ${request.originalUrl} ${status} error: ${exception.message}`,
    );
    response
      .status(status)
      .json(formatResponse(false, status, exception.message, null));
  }
}
