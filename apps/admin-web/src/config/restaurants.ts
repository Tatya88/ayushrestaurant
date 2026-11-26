export interface RestaurantProfile {
  id: string;
  name: string;
  city: string;
  branches: number;
  plan: string;
  status: string;
  revenue: number;
  contact: string;
  email: string;
  ownerEmail?: string;
}

export interface RestaurantAccount {
  id: string;
  label: string;
  name: string;
  email: string;
  password?: string;
  role: 'PLATFORM_ADMIN' | 'ORGANIZATION_OWNER' | 'BRANCH_MANAGER' | 'CASHIER' | 'WAITER' | 'KITCHEN_STAFF';
  restaurantName: string;
  branchName: string;
  status: 'Active' | 'Inactive';
  lastLogin?: string;
}

export const DEFAULT_RESTAURANTS: RestaurantProfile[] = [
  {
    id: 'd3b07340-0001-4000-8000-000000000001',
    name: 'RestaurantOS Demo Kitchen',
    city: 'Tech City',
    branches: 1,
    plan: 'Enterprise Demo',
    status: 'Active',
    revenue: 0,
    contact: '+91 20 5550 0199',
    email: 'demo-kitchen@ebiz-restaurantos.com',
    ownerEmail: 'owner.demo@ebiz-restaurantos.internal',
  },
];

export const BASE_SEEDED_ACCOUNTS: RestaurantAccount[] = [
  { id: 'U-DEMO-ADMIN', label: 'Platform Admin', name: 'Demo Administrator', email: 'admin.demo@ebiz-restaurantos.internal', role: 'PLATFORM_ADMIN', restaurantName: 'RestaurantOS Demo Kitchen', branchName: 'HQ Platform', status: 'Active', lastLogin: 'Just now' },
  { id: 'U-DEMO-OWNER', label: 'Restaurant Owner', name: 'Demo Owner', email: 'owner.demo@ebiz-restaurantos.internal', role: 'ORGANIZATION_OWNER', restaurantName: 'RestaurantOS Demo Kitchen', branchName: 'Flagship Demo Outlet', status: 'Active', lastLogin: '10 mins ago' },
  { id: 'U-DEMO-MGR', label: 'Branch Manager', name: 'Demo Manager', email: 'manager.demo@ebiz-restaurantos.internal', role: 'BRANCH_MANAGER', restaurantName: 'RestaurantOS Demo Kitchen', branchName: 'Flagship Demo Outlet', status: 'Active', lastLogin: '1 hr ago' },
  { id: 'U-DEMO-CASHIER', label: 'Cashier Terminal', name: 'Demo Cashier', email: 'cashier.demo@ebiz-restaurantos.internal', role: 'CASHIER', restaurantName: 'RestaurantOS Demo Kitchen', branchName: 'Flagship Demo Outlet', status: 'Active', lastLogin: '3 hrs ago' },
  { id: 'U-DEMO-WAITER', label: 'Floor Waiter POS', name: 'Demo Waiter', email: 'waiter.demo@ebiz-restaurantos.internal', role: 'WAITER', restaurantName: 'RestaurantOS Demo Kitchen', branchName: 'Flagship Demo Outlet', status: 'Active', lastLogin: 'Just now' },
  { id: 'U-DEMO-KITCHEN', label: 'Kitchen Master KDS', name: 'Demo Chef', email: 'chef.demo@ebiz-restaurantos.internal', role: 'KITCHEN_STAFF', restaurantName: 'RestaurantOS Demo Kitchen', branchName: 'Flagship Demo Outlet', status: 'Active', lastLogin: '25 mins ago' },
];

export function getManagedRestaurants(): RestaurantProfile[] {
  try {
    const saved = localStorage.getItem('ebiz_managed_restaurants');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore JSON errors and fallback
  }
  return DEFAULT_RESTAURANTS;
}

export function saveManagedRestaurants(list: RestaurantProfile[]): void {
  localStorage.setItem('ebiz_managed_restaurants', JSON.stringify(list));
  window.dispatchEvent(new Event('ebiz_restaurants_updated'));
}

export function getActiveRestaurant(): RestaurantProfile {
  try {
    const raw = localStorage.getItem('ebiz_active_restaurant');
    if (!raw) return DEFAULT_RESTAURANTS[0];
    let activeName = raw;
    if (raw.startsWith('{')) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.name) activeName = parsed.name;
      } catch {
        // ignore
      }
    }
    const all = getManagedRestaurants();
    const found = all.find((r) => r.name.toLowerCase() === activeName.toLowerCase());
    if (found) return found;
  } catch {
    // Ignore error
  }
  return DEFAULT_RESTAURANTS[0];
}

export function setActiveRestaurant(restaurant: RestaurantProfile): void {
  localStorage.setItem('ebiz_active_restaurant', restaurant.name);
  window.dispatchEvent(new Event('ebiz_active_restaurant_changed'));
}

export function setActiveRestaurantByName(restaurantName: string): RestaurantProfile {
  const all = getManagedRestaurants();
  const target = all.find((r) => r.name.toLowerCase() === restaurantName.toLowerCase()) || {
    id: String(Date.now()).slice(-4),
    name: restaurantName,
    city: 'Pune',
    branches: 1,
    plan: 'Pro',
    status: 'Active',
    revenue: 0,
    contact: '+91 98000 00000',
    email: `${restaurantName.toLowerCase().replace(/\s+/g, '')}@example.com`,
  };
  setActiveRestaurant(target);
  return target;
}

export function getProvisionedAccounts(): RestaurantAccount[] {
  try {
    const saved = localStorage.getItem('ebiz_provisioned_users');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore error
  }
  return BASE_SEEDED_ACCOUNTS;
}

export function saveProvisionedAccounts(accounts: RestaurantAccount[]): void {
  localStorage.setItem('ebiz_provisioned_users', JSON.stringify(accounts));
  window.dispatchEvent(new Event('ebiz_users_updated'));
}

export function provisionRestaurantInfrastructure(
  restaurant: RestaurantProfile,
  branchName?: string
): { accounts: RestaurantAccount[]; branchName: string } {
  const cleanSlug = restaurant.name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const primaryBranch = branchName || `${restaurant.name} - Main Branch`;

  const newAccounts: RestaurantAccount[] = [
    {
      id: `U-${cleanSlug}-1`,
      label: `${restaurant.name} Owner`,
      name: `${restaurant.name} Owner`,
      email: `owner@${cleanSlug}.test`,
      password: 'Password123!',
      role: 'ORGANIZATION_OWNER',
      restaurantName: restaurant.name,
      branchName: primaryBranch,
      status: 'Active',
      lastLogin: 'Never',
    },
    {
      id: `U-${cleanSlug}-2`,
      label: `${restaurant.name} Manager`,
      name: `${restaurant.name} Manager`,
      email: `manager@${cleanSlug}.test`,
      password: 'Password123!',
      role: 'BRANCH_MANAGER',
      restaurantName: restaurant.name,
      branchName: primaryBranch,
      status: 'Active',
      lastLogin: 'Never',
    },
    {
      id: `U-${cleanSlug}-3`,
      label: `${restaurant.name} Cashier`,
      name: `${restaurant.name} Cashier`,
      email: `cashier@${cleanSlug}.test`,
      password: 'Password123!',
      role: 'CASHIER',
      restaurantName: restaurant.name,
      branchName: primaryBranch,
      status: 'Active',
      lastLogin: 'Never',
    },
    {
      id: `U-${cleanSlug}-4`,
      label: `${restaurant.name} Waiter`,
      name: `${restaurant.name} Waiter`,
      email: `waiter@${cleanSlug}.test`,
      password: 'Password123!',
      role: 'WAITER',
      restaurantName: restaurant.name,
      branchName: primaryBranch,
      status: 'Active',
      lastLogin: 'Never',
    },
    {
      id: `U-${cleanSlug}-5`,
      label: `${restaurant.name} Kitchen`,
      name: `Chef of ${restaurant.name}`,
      email: `kitchen@${cleanSlug}.test`,
      password: 'Password123!',
      role: 'KITCHEN_STAFF',
      restaurantName: restaurant.name,
      branchName: primaryBranch,
      status: 'Active',
      lastLogin: 'Never',
    },
  ];

  const currentAccounts = getProvisionedAccounts();
  const filtered = currentAccounts.filter((a) => a.restaurantName !== restaurant.name);
  const updatedAccounts = [...filtered, ...newAccounts];
  saveProvisionedAccounts(updatedAccounts);

  return { accounts: newAccounts, branchName: primaryBranch };
}

export function deleteRestaurantInfrastructure(restaurantId: string): void {
  const all = getManagedRestaurants();
  const target = all.find((r) => r.id === restaurantId);
  if (!target) return;

  const remaining = all.filter((r) => r.id !== restaurantId);
  saveManagedRestaurants(remaining);

  // Remove provisioned users for this restaurant
  const currentAccounts = getProvisionedAccounts();
  const remainingAccounts = currentAccounts.filter((a) => a.restaurantName !== target.name);
  saveProvisionedAccounts(remainingAccounts);

  // Reset active restaurant if the deleted one was active
  const active = getActiveRestaurant();
  if (active.name === target.name && remaining.length > 0) {
    setActiveRestaurant(remaining[0]);
  }
}
