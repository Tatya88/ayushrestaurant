import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  Store,
  GitBranch,
  CreditCard,
  ShoppingBag,
  Users,
  BarChart3,
  Headphones,
  Settings,
  ChefHat,
  Flame,
  Package,
} from 'lucide-react';

export interface NavItem {
  id: string;
  name: string;
  path: string;
  icon: LucideIcon;
  badge?: string | number;
}

// Super Admin Navigation (All access)
export const superAdminNav: NavItem[] = [
  { id: 'dashboard', name: 'Dashboard', path: '/super-admin/dashboard', icon: LayoutDashboard },
  { id: 'restaurants', name: 'Restaurants', path: '/super-admin/dashboard?tab=Restaurants', icon: Store },
  { id: 'branches', name: 'Branches', path: '/super-admin/dashboard?tab=Branches', icon: GitBranch },
  { id: 'subscriptions', name: 'Subscriptions', path: '/super-admin/dashboard?tab=Subscriptions', icon: CreditCard },
  { id: 'orders', name: 'Orders', path: '/super-admin/dashboard?tab=Orders', icon: ShoppingBag },
  { id: 'users', name: 'Users & Roles', path: '/super-admin/dashboard?tab=Users%20%26%20Roles', icon: Users },
  { id: 'reports', name: 'Reports', path: '/super-admin/dashboard?tab=Reports', icon: BarChart3 },
  { id: 'support', name: 'Support', path: '/super-admin/dashboard?tab=Support', icon: Headphones },
  { id: 'settings', name: 'Settings', path: '/super-admin/dashboard?tab=Settings', icon: Settings },
];

// Restaurant Owner Navigation (Organization level)
export const ownerNav: NavItem[] = [
  { id: 'owner-dashboard', name: 'Dashboard', path: '/owner/dashboard', icon: LayoutDashboard },
  { id: 'owner-table-pos', name: 'Table Order POS', path: '/waiter/orders', icon: ShoppingBag },
  { id: 'owner-billing', name: 'Billing & Cash', path: '/billing', icon: CreditCard },
  { id: 'owner-kds', name: 'Kitchen Live Status', path: '/kitchen/live', icon: Flame },
  { id: 'owner-orders', name: 'Live Orders', path: '/owner/dashboard?tab=Live%20Orders', icon: ShoppingBag },
  { id: 'owner-branches', name: 'Branches', path: '/owner/dashboard?tab=Branches', icon: GitBranch },
  { id: 'owner-staff', name: 'Staff & Captains', path: '/staff', icon: Users },
  { id: 'owner-inventory', name: 'Inventory', path: '/inventory', icon: Package },
  { id: 'owner-reports', name: 'Reports', path: '/reports', icon: BarChart3 },
  { id: 'owner-support', name: 'Support Inbox', path: '/support', icon: Headphones },
  { id: 'owner-settings', name: 'Store Settings', path: '/settings', icon: Settings },
];

// Branch Manager Navigation (Single branch management)
export const managerNav: NavItem[] = [
  { id: 'mgr-dashboard', name: 'Branch Overview', path: '/owner/dashboard', icon: LayoutDashboard },
  { id: 'mgr-table-pos', name: 'Table Order POS', path: '/waiter/orders', icon: ShoppingBag },
  { id: 'mgr-billing', name: 'Billing POS', path: '/billing', icon: CreditCard },
  { id: 'mgr-kds', name: 'Kitchen Live Status', path: '/kitchen/live', icon: Flame },
  { id: 'mgr-orders', name: 'Live Orders', path: '/owner/dashboard?tab=Live%20Orders', icon: ShoppingBag },
  { id: 'mgr-staff', name: 'Floor Staff', path: '/staff', icon: Users },
  { id: 'mgr-inventory', name: 'Stock & Inventory', path: '/inventory', icon: Package },
  { id: 'mgr-reports', name: 'Reports', path: '/reports', icon: BarChart3 },
  { id: 'mgr-support', name: 'Support Desk', path: '/support', icon: Headphones },
];

// Kitchen Staff Navigation (Kitchen operations)
export const kitchenNav: NavItem[] = [
  { id: 'kds-live', name: 'Live KOT Stream', path: '/kitchen/live', icon: Flame },
  { id: 'kds-board', name: 'Kitchen KDS', path: '/kitchen/dashboard', icon: ChefHat },
  { id: 'kds-inventory', name: 'Ingredients Stock', path: '/inventory', icon: Package },
  { id: 'kds-support', name: 'Support Desk', path: '/support', icon: Headphones },
];

// Cashier / Billing Staff Navigation (Role-Scoped: Billing settlement & desk)
export const cashierNav: NavItem[] = [
  { id: 'cash-billing', name: 'Billing POS', path: '/billing', icon: CreditCard },
  { id: 'cash-support', name: 'Support Desk', path: '/support', icon: Headphones },
];

// Waiter / Service Captain Navigation (Role-Scoped: Table orders & live kitchen readiness)
export const waiterNav: NavItem[] = [
  { id: 'waiter-pos', name: 'Table Order POS', path: '/waiter/orders', icon: ShoppingBag },
  { id: 'waiter-kds', name: 'Kitchen Live Status', path: '/kitchen/live', icon: Flame },
  { id: 'waiter-support', name: 'Support Desk', path: '/support', icon: Headphones },
];

// Inventory Manager Navigation
export const inventoryNav: NavItem[] = [
  { id: 'inv-dashboard', name: 'Stock Levels', path: '/inventory', icon: Package },
  { id: 'inv-kitchen', name: 'Kitchen KDS', path: '/kitchen/dashboard', icon: ChefHat },
  { id: 'inv-support', name: 'Support Desk', path: '/support', icon: Headphones },
];

export function getNavigationForUser(roles: string[] = []): NavItem[] {
  if (roles.includes('PLATFORM_ADMIN')) {
    return superAdminNav;
  }
  if (roles.includes('ORGANIZATION_OWNER')) {
    return ownerNav;
  }
  if (roles.includes('BRANCH_MANAGER')) {
    return managerNav;
  }

  // Multi-role merge for operational staff
  const navMap = new Map<string, NavItem>();
  if (roles.includes('WAITER')) {
    waiterNav.forEach((item) => navMap.set(item.id, item));
  }
  if (roles.includes('CASHIER')) {
    cashierNav.forEach((item) => navMap.set(item.id, item));
  }
  if (roles.includes('KITCHEN_STAFF')) {
    kitchenNav.forEach((item) => navMap.set(item.id, item));
  }

  if (navMap.size > 0) {
    return Array.from(navMap.values());
  }

  return ownerNav;
}

export function getDefaultRouteForUser(roles: string[] = []): string {
  if (roles.includes('PLATFORM_ADMIN')) {
    return '/super-admin/dashboard';
  }
  if (roles.includes('ORGANIZATION_OWNER') || roles.includes('BRANCH_MANAGER')) {
    return '/owner/dashboard';
  }
  if (roles.includes('WAITER')) {
    return '/waiter/orders';
  }
  if (roles.includes('KITCHEN_STAFF')) {
    return '/kitchen/live';
  }
  if (roles.includes('CASHIER')) {
    return '/billing';
  }
  return '/owner/dashboard';
}
