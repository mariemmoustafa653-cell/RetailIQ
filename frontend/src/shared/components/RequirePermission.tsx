import React, { type ReactNode } from 'react';
import { type Permission, hasPermission } from '@/shared/lib/permissions';
import { useAuthStore } from '@/shared/stores/auth.store';

interface RequirePermissionProps {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}

export function RequirePermission({ permission, children, fallback = null }: RequirePermissionProps) {
  const { user } = useAuthStore();

  if (!user || !hasPermission(user.role, permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
