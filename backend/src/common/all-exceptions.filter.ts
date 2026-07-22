import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from './errors';

interface ErrorEnvelope {
  success: false;
  error: { code: string; message: string; details?: unknown };
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let envelope: ErrorEnvelope = {
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Internal server error' },
    };

    if (exception instanceof AppError) {
      status = exception.status;
      envelope = { success: false, error: { code: exception.code, message: exception.message } };
    } else if (exception instanceof ZodError) {
      status = HttpStatus.BAD_REQUEST;
      envelope = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: exception.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
        },
      };
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      const message =
        typeof body === 'string'
          ? body
          : ((body as { message?: string | string[] }).message ?? exception.message);
      envelope = {
        success: false,
        error: {
          code: HttpStatus[status] ?? 'HTTP_ERROR',
          message: Array.isArray(message) ? message.join(', ') : message,
        },
      };
    }

    // Never leak internals on unexpected errors — log them instead.
    if (status >= 500) {
      this.logger.error(exception instanceof Error ? (exception.stack ?? exception.message) : String(exception));
      if (!(exception instanceof AppError)) {
        envelope = {
          success: false,
          error: { code: 'INTERNAL_ERROR', message: 'Internal server error' },
        };
      }
    }

    response.status(status).json(envelope);
  }
}
