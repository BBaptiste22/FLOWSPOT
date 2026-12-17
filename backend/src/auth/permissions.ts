export enum UserRole {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE',
  VIEWER = 'VIEWER',
}

/** Chaque permission utilise un bit distinct du masque. */
export enum Permission {
  CLIENT_READ = 1 << 0,
  CLIENT_WRITE = 1 << 1,
  QUEUE_READ = 1 << 2,
  QUEUE_WRITE = 1 << 3,
  ENTRY_READ = 1 << 4,
  ENTRY_WRITE = 1 << 5,
  ROLE_MANAGE = 1 << 6,
}

export const ROLE_PERMISSIONS: Record<UserRole, number> = {
  [UserRole.ADMIN]: Object.values(Permission)
    .filter((value): value is number => typeof value === 'number')
    .reduce((mask, permission) => mask | permission, 0),
  [UserRole.EMPLOYEE]: Permission.CLIENT_READ
    | Permission.CLIENT_WRITE
    | Permission.QUEUE_READ
    | Permission.QUEUE_WRITE
    | Permission.ENTRY_READ
    | Permission.ENTRY_WRITE,
  [UserRole.VIEWER]: Permission.CLIENT_READ
    | Permission.QUEUE_READ
    | Permission.ENTRY_READ,
};

export function hasPermission(mask: number, permission: Permission): boolean {
  return (mask & permission) === permission;
}
