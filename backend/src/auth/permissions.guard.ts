import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRED_PERMISSIONS_KEY } from './require-permissions.decorator';
import { Permission, hasPermission } from './permissions';

interface AuthenticatedRequest {
  user?: { permissionMask?: number };
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Permission[]>(REQUIRED_PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required?.length) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const mask = request.user?.permissionMask;
    if (typeof mask !== 'number' || !required.every((permission) => hasPermission(mask, permission))) {
      throw new ForbiddenException('Vous ne disposez pas des permissions nécessaires.');
    }
    return true;
  }
}
