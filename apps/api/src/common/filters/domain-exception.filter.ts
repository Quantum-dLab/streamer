import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '../domain/domain-error';

/**
 * Maps framework-free domain errors to HTTP responses. Use cases throw
 * `DomainError` subclasses; this is the single place that knows the HTTP mapping.
 */
const STATUS_BY_CODE: Record<string, number> = {
  CHANNEL_NOT_FOUND: HttpStatus.NOT_FOUND,
  CHANNEL_SLUG_TAKEN: HttpStatus.CONFLICT,
  INVALID_CHANNEL_SLUG: HttpStatus.BAD_REQUEST,
  CHANNEL_NOT_LIVE: HttpStatus.CONFLICT,
  CHANNEL_OWNERSHIP_ERROR: HttpStatus.FORBIDDEN,
};

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: DomainError, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = STATUS_BY_CODE[exception.code] ?? HttpStatus.BAD_REQUEST;

    response.status(status).json({
      statusCode: status,
      code: exception.code,
      message: exception.message,
    });
  }
}
