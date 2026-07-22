import { HttpStatus } from '@nestjs/common';

/** Base class for domain errors. The exception filter maps these to the error envelope. */
export class AppError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number = HttpStatus.BAD_REQUEST,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super('NOT_FOUND', `${resource} not found`, HttpStatus.NOT_FOUND);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'You do not have access to this resource') {
    super('FORBIDDEN', message, HttpStatus.FORBIDDEN);
  }
}

export class StorageNotConfiguredError extends AppError {
  constructor() {
    super(
      'STORAGE_NOT_CONFIGURED',
      'Object storage is not configured on this server',
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }
}
