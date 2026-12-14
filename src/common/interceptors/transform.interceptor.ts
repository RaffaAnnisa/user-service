import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { instanceToPlain } from 'class-transformer';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponse<unknown> | undefined> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<unknown> | undefined> {
    return next.handle().pipe(
      map((data) => {
        // 204 No Content tidak punya body
        if (data === undefined || data === null) return undefined;
        return { success: true, data: instanceToPlain(data) };
      }),
    );
  }
}
