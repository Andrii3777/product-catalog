import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  Logger,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { formatResponse } from 'src/utils/response.util';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  logger = new Logger();

  constructor() {}

  catch(exception: unknown, host: ArgumentsHost) {
    console.error('Error: ', exception);
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status = HttpStatus.INTERNAL_SERVER_ERROR;
    const message =
      exception instanceof Error ? exception.message : 'Internal server error';

    this.logger.error(
      `${request.method} ${request.originalUrl} ${status} error: ${message}`,
    );

    response.status(status).json(formatResponse(false, status, message, null));
  }
}
