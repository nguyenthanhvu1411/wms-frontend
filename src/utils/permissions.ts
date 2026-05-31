import type { AuthUser } from '../types/auth';

export type Role = 'Admin' | 'WarehouseManager' | 'Staff' | 'Sales' | 'Purchasing';
export type Permission = string;

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  Admin: ['*'],
  WarehouseManager: [
    'dashboard.view',
    'warehouse.view',
    'warehouse.manage',
    'product.view',
    'product.manage',
    'inventory.view',
    'inventory.adjust',
    'inbound.create',
    'inbound.approve',
    'outbound.create',
    'outbound.approve',
    'transfer.create',
    'transfer.approve',
    'cyclecount.create',
    'cyclecount.approve',
    'purchase_order.create',
    'purchase_order.approve',
    'sales_order.create',
    'sales_order.approve',
    'report.view',
  ],
  Staff: [
    'warehouse.view',
    'product.view',
    'inventory.view',
    'inbound.create',
    'outbound.create',
    'cyclecount.create',
  ],
  Sales: ['dashboard.view', 'sales_order.create', 'outbound.view', 'inventory.view', 'notification.view'],
  Purchasing: ['dashboard.view', 'supplier.view', 'purchase_order.create', 'inbound.create', 'inventory.view', 'notification.view'],
};

const normalizePermission = (permission: string) => permission.replaceAll('_', '').toLowerCase();

const userPermissions = (user: Pick<AuthUser, 'permissions' | 'role'> | null | undefined) => {
  if (!user) return [];
  return user.permissions?.length ? user.permissions : getPermissionsByRole(user.role as Role);
};

export const isAdmin = (user: Pick<AuthUser, 'role' | 'permissions'> | null | undefined): boolean =>
  user?.role === 'Admin' || Boolean(user?.permissions?.includes('*'));

export const hasRole = (user: Pick<AuthUser, 'role'> | null | undefined, role: string): boolean =>
  user?.role === role;

export const hasPermission = (user: Pick<AuthUser, 'permissions' | 'role'> | null | undefined, permission: Permission): boolean => {
  if (!permission) return true;
  if (isAdmin(user)) return true;

  const permissions = userPermissions(user);
  if (permissions.includes(permission)) return true;

  const normalizedRequired = normalizePermission(permission);
  if (permissions.some((item) => normalizePermission(item) === normalizedRequired)) return true;

  if (permission.endsWith('.view')) {
    const moduleName = permission.split('.')[0];
    const normalizedModule = normalizePermission(moduleName);
    return permissions.some((item) => {
      const normalized = normalizePermission(item);
      return normalized.startsWith(normalizedModule) && (
        normalized.endsWith('.manage') ||
        normalized.endsWith('.create') ||
        normalized.endsWith('.update') ||
        normalized.endsWith('.approve') ||
        normalized.endsWith('.view')
      );
    });
  }

  return false;
};

export const hasAnyPermission = (
  user: Pick<AuthUser, 'permissions' | 'role'> | null | undefined,
  permissions: Permission[]
): boolean => permissions.some((permission) => hasPermission(user, permission));

export const getPermissionsByRole = (role: Role): Permission[] => ROLE_PERMISSIONS[role] || [];
