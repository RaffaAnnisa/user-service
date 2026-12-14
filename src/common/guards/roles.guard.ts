import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator.js';

/**
 * Simulasi proteksi endpoint: role dibaca dari header `x-user-role`.
 * Endpoint tanpa @Roles(...) tetap terbuka.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const req = context.switchToHttp().getRequest();
    const role = req.headers['x-user-role'];
    if (!role || !required.includes(String(role))) {
      throw new ForbiddenException(
        `Akses ditolak. Role yang dibutuhkan: ${required.join(', ')}`,
      );
    }
    return true;
  }
}
