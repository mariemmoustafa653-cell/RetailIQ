export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  ANALYST = 'ANALYST',
  VIEWER = 'VIEWER',
}

export type Permission =
  | 'view:dashboard'
  | 'view:analytics'
  | 'run:forecasts'
  | 'view:decisions'
  | 'act:decisions'
  | 'manage:scenarios'
  | 'create:reports'
  | 'schedule:reports'
  | 'use:ai_assistant'
  | 'manage:users'
  | 'manage:system'
  | 'manage:roles';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.SUPER_ADMIN]: [
    'view:dashboard',
    'view:analytics',
    'run:forecasts',
    'view:decisions',
    'act:decisions',
    'manage:scenarios',
    'create:reports',
    'schedule:reports',
    'use:ai_assistant',
    'manage:users',
    'manage:system',
    'manage:roles',
  ],
  [UserRole.ADMIN]: [
    'view:dashboard',
    'view:analytics',
    'run:forecasts',
    'view:decisions',
    'act:decisions',
    'manage:scenarios',
    'create:reports',
    'schedule:reports',
    'use:ai_assistant',
    'manage:users',
    'manage:system',
  ],
  [UserRole.MANAGER]: [
    'view:dashboard',
    'view:analytics',
    'run:forecasts',
    'view:decisions',
    'act:decisions',
    'manage:scenarios',
    'create:reports',
    'schedule:reports',
    'use:ai_assistant',
  ],
  [UserRole.ANALYST]: [
    'view:dashboard',
    'view:analytics',
    'run:forecasts',
    'view:decisions',
    'manage:scenarios',
    'create:reports',
    'use:ai_assistant',
  ],
  [UserRole.VIEWER]: [
    'view:dashboard',
    'view:analytics',
    'view:decisions',
  ],
};

export const hasPermission = (role: UserRole | null, permission: Permission): boolean => {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
};
