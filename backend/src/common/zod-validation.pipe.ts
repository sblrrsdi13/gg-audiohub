import { Injectable, PipeTransform } from '@nestjs/common';
import type { ZodType } from 'zod';

/**
 * Usage: @Body(new ZodValidationPipe(createThingSchema)) body: CreateThing
 * ZodError is mapped to a 400 envelope by AllExceptionsFilter.
 */
@Injectable()
export class ZodValidationPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodType<T>) {}

  transform(value: unknown): T {
    return this.schema.parse(value);
  }
}
