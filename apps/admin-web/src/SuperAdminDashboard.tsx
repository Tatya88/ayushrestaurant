import { useMemo, useState, useEffect } from 'react';
import { useSearchParams, useOutletContext, useNavigate } from 'react-router-dom';
import {
  Store, GitBranch, CreditCard,
  TrendingUp, CircleCheck,
  Plus, X, Edit, Trash2,
  CheckCircle2,
  Download, Save,
  Eye, MapPin,
  ChefHat, Activity, Power, Users,
  Shield, Building, Clock, Flame, Receipt, Smartphone,
  Printer, Lock, RefreshCw, Utensils, LogIn, Copy
} from 'lucide-react';
import PageHeader from './components/PageHeader';
import { useToast } from './context/ToastContext';
import {
  type RoleSettingsState,
  loadRoleSettings,
  saveRoleSettings,
  DEFAULT_ROLE_SETTINGS
} from './types/settings';
import {
  getManagedRestaurants,
  saveManagedRestaurants,
  getActiveRestaurant,
  setActiveRestaurant,
  setActiveRestaurantByName,
  getProvisionedAccounts,
  saveProvisionedAccounts,
  provisionRestaurantInfrastructure,
  deleteRestaurantInfrastructure,
  type RestaurantProfile,
  type RestaurantAccount,
} from './config/restaurants';
import './App.css';

interface RestaurantItem {
  id: string;
  name: string;
  city: string;
  branches: number;
  plan: string;
  status: string;
  revenue: number;
  contact: string;
  email: string;
}

interface BranchItem {
  id: string;
  name: string;
  restaurant: string;
  city: string;
  address: string;
  phone: string;
  gstin: string;
  tables: number;
  activeTables: number;
  staff: number;
  manager: string;
  managerEmail: string;
  todaySales: number;
  todayOrders: number;
  pendingKot: number;
  status: 'Open' | 'Closed' | 'Maintenance';
  printersOnline: number;
  kdsOnline: number;
}

interface SubscriptionItem {
  id: string;
  restaurant: string;
  plan: string;
  amount: number;
  cycle: string;
  nextBilling: string;
  status: string;
}

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  lastLogin?: string;
  restaurantName?: string;
  branchName?: string;
  password?: string;
}

const initialRestaurants: RestaurantItem[] = [
  { id: '1', name: 'Sai Hotel', city: 'Pune', branches: 3, plan: 'Pro', status: 'Active', revenue: 275000, contact: '+91 98220 12345', email: 'owner@saihotel.com' },
  { id: '2', name: 'Spice Villa', city: 'Mumbai', branches: 5, plan: 'Enterprise', status: 'Active', revenue: 210000, contact: '+91 98220 54321', email: 'contact@spicevilla.in' },
  { id: '3', name: 'Royal Dine', city: 'Nashik', branches: 4, plan: 'Pro', status: 'Active', revenue: 185000, contact: '+91 98220 98765', email: 'ops@royaldine.com' },
  { id: '4', name: 'Green Leaf', city: 'Nagpur', branches: 2, plan: 'Basic', status: 'Trial', revenue: 125000, contact: '+91 98220 67890', email: 'greenleaf@gmail.com' },
  { id: '5', name: 'Food Junction', city: 'Pune', branches: 6, plan: 'Pro', status: 'Active', revenue: 98000, contact: '+91 98220 11223', email: 'admin@foodjunction.com' },
];

const initialBranches: BranchItem[] = [
  {
    id: 'B1',
    name: 'FC Road Outlet',
    restaurant: 'Sai Hotel',
    city: 'Pune',
    address: '1204 FC Road, Deccan Gymkhana, Pune 411004',
    phone: '+91 98220 11001',
    gstin: '27AABCS1429B1Z1',
    tables: 18,
    activeTables: 12,
    staff: 14,
    manager: 'Rohan Deshmukh',
    managerEmail: 'rohan.deshmukh@saihotel.test',
    todaySales: 85420,
    todayOrders: 172,
    pendingKot: 5,
    status: 'Open',
    printersOnline: 3,
    kdsOnline: 2,
  },
  {
    id: 'B2',
    name: 'Kothrud Central',
    restaurant: 'Sai Hotel',
    city: 'Pune',
    address: 'Shop 4, Paud Road, Kothrud, Pune 411038',
    phone: '+91 98220 11002',
    gstin: '27AABCS1429B1Z2',
    tables: 14,
    activeTables: 8,
    staff: 9,
    manager: 'Amit Patil',
    managerEmail: 'amit.patil@saihotel.test',
    todaySales: 64200,
    todayOrders: 128,
    pendingKot: 3,
    status: 'Open',
    printersOnline: 2,
    kdsOnline: 1,
  },
  {
    id: 'B3',
    name: 'Hinjawadi IT Park',
    restaurant: 'Sai Hotel',
    city: 'Pune',
    address: 'Phase 1, High Street, Hinjawadi, Pune 411057',
    phone: '+91 98220 11003',
    gstin: '27AABCS1429B1Z3',
    tables: 24,
    activeTables: 16,
    staff: 18,
    manager: 'Suresh Kulkarni',
    managerEmail: 'suresh.k@saihotel.test',
    todaySales: 112500,
    todayOrders: 214,
    pendingKot: 8,
    status: 'Open',
    printersOnline: 4,
    kdsOnline: 3,
  },
  {
    id: 'B4',
    name: 'Bandra West Flagship',
    restaurant: 'Spice Villa',
    city: 'Mumbai',
    address: 'Linking Road, Bandra West, Mumbai 400050',
    phone: '+91 98220 22001',
    gstin: '27AABCS5566C1Z4',
    tables: 28,
    activeTables: 22,
    staff: 22,
    manager: 'Vikram Mehta',
    managerEmail: 'vikram.m@spicevilla.in',
    todaySales: 125680,
    todayOrders: 254,
    pendingKot: 9,
    status: 'Open',
    printersOnline: 4,
    kdsOnline: 3,
  },
  {
    id: 'B5',
    name: 'Juhu Beachfront',
    restaurant: 'Spice Villa',
    city: 'Mumbai',
    address: 'Juhu Tara Road, Juhu, Mumbai 400049',
    phone: '+91 98220 22002',
    gstin: '27AABCS5566C1Z5',
    tables: 32,
    activeTables: 18,
    staff: 24,
    manager: 'Sunita Shetty',
    managerEmail: 'sunita.s@spicevilla.in',
    todaySales: 98400,
    todayOrders: 190,
    pendingKot: 6,
    status: 'Open',
    printersOnline: 4,
    kdsOnline: 2,
  },
  {
    id: 'B6',
    name: 'College Road Outlet',
    restaurant: 'Royal Dine',
    city: 'Nashik',
    address: 'College Road, Opposite City Center, Nashik 422005',
    phone: '+91 98220 33001',
    gstin: '27AABCS9988D1Z6',
    tables: 16,
    activeTables: 10,
    staff: 12,
    manager: 'Pooja Shinde',
    managerEmail: 'pooja.s@royaldine.com',
    todaySales: 64350,
    todayOrders: 128,
    pendingKot: 3,
    status: 'Open',
    printersOnline: 2,
    kdsOnline: 2,
  },
  {
    id: 'B7',
    name: 'Gangapur Road',
    restaurant: 'Royal Dine',
    city: 'Nashik',
    address: 'Serene Meadows, Gangapur Road, Nashik 422013',
    phone: '+91 98220 33002',
    gstin: '27AABCS9988D1Z7',
    tables: 20,
    activeTables: 0,
    staff: 14,
    manager: 'Sachin Pawar',
    managerEmail: 'sachin.p@royaldine.com',
    todaySales: 0,
    todayOrders: 0,
    pendingKot: 0,
    status: 'Closed',
    printersOnline: 2,
    kdsOnline: 0,
  },
];

const initialSubscriptions: SubscriptionItem[] = [
  { id: 'SUB-101', restaurant: 'Sai Hotel', plan: 'Professional Plan', amount: 4999, cycle: 'Monthly', nextBilling: 'Nov 28, 2026', status: 'Active' },
  { id: 'SUB-102', restaurant: 'Spice Villa', plan: 'Enterprise Unlimited', amount: 14999, cycle: 'Monthly', nextBilling: 'Dec 05, 2026', status: 'Active' },
  { id: 'SUB-103', restaurant: 'Royal Dine', plan: 'Professional Plan', amount: 4999, cycle: 'Monthly', nextBilling: 'Nov 20, 2026', status: 'Active' },
  { id: 'SUB-104', restaurant: 'Green Leaf', plan: 'Basic Starter', amount: 1999, cycle: 'Monthly', nextBilling: 'Nov 15, 2026', status: 'Trial' },
  { id: 'SUB-105', restaurant: 'Food Junction', plan: 'Professional Plan', amount: 4999, cycle: 'Monthly', nextBilling: 'Dec 01, 2026', status: 'Active' },
];

const SUBSCRIPTIONS_STORAGE_KEY = 'ebiz_subscriptions_v1';

function loadSavedSubscriptions(): SubscriptionItem[] {
  try {
    const raw = localStorage.getItem(SUBSCRIPTIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore JSON errors
  }
  return initialSubscriptions;
}

function persistSubscriptions(items: SubscriptionItem[]): void {
  try {
    localStorage.setItem(SUBSCRIPTIONS_STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Failed to persist subscriptions', e);
  }
}

const initialOrders = [
  { id: 'ORD-9021', restaurant: 'Sai Hotel', branch: 'FC Road', items: '2x Paneer Tikka, 3x Butter Naan', total: 840, status: 'Completed', time: '10 mins ago', payment: 'UPI' },
  { id: 'ORD-9020', restaurant: 'Spice Villa', branch: 'Bandra West', items: '1x Biryani Handi, 2x Cold Drink', total: 1250, status: 'In Kitchen', time: '14 mins ago', payment: 'Card' },
  { id: 'ORD-9019', restaurant: 'Royal Dine', branch: 'College Road', items: '4x Thali Special', total: 1600, status: 'Completed', time: '22 mins ago', payment: 'Cash' },
  { id: 'ORD-9018', restaurant: 'Sai Hotel', branch: 'Kothrud', items: '1x Veg Crispy, 2x Dal Tadka', total: 540, status: 'Served', time: '35 mins ago', payment: 'UPI' },
  { id: 'ORD-9017', restaurant: 'Green Leaf', branch: 'Nagpur Main', items: '2x Masala Dosa, 2x Filter Coffee', total: 320, status: 'Completed', time: '40 mins ago', payment: 'UPI' },
  { id: 'ORD-9016', restaurant: 'Spice Villa', branch: 'Juhu Beach', items: '1x Seafood Platter', total: 2400, status: 'In Kitchen', time: '52 mins ago', payment: 'Card' },
];

const revenue = [32, 42, 52, 47, 61, 73, 65, 82, 88, 79, 92, 100];
const money = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export default function SuperAdminDashboard() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const context = useOutletContext<{ globalSearch?: string }>();
  const activeTab = searchParams.get('tab') || 'Dashboard';

  const [period, setPeriod] = useState('This Year');

  // Core collections
  const [restaurants, setRestaurants] = useState<RestaurantItem[]>(() => getManagedRestaurants() as unknown as RestaurantItem[]);
  const [branches, setBranches] = useState<BranchItem[]>(initialBranches);
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>(loadSavedSubscriptions);
  const [orders] = useState(initialOrders);
  const [users, setUsers] = useState<UserItem[]>(() => getProvisionedAccounts() as unknown as UserItem[]);
  const [selectedRestaurantBrand, setSelectedRestaurantBrand] = useState(() => getActiveRestaurant().name);

  // Auto-provisioning Success Modal state
  const [provisionedSuccessModal, setProvisionedSuccessModal] = useState<{
    restaurantName: string;
    branchName: string;
    accounts: RestaurantAccount[];
  } | null>(null);

  // Synchronize users and restaurants
  useEffect(() => {
    const handleSync = () => {
      setRestaurants(getManagedRestaurants() as unknown as RestaurantItem[]);
      setUsers(getProvisionedAccounts() as unknown as UserItem[]);
    };
    window.addEventListener('ebiz_restaurants_updated', handleSync);
    window.addEventListener('ebiz_users_updated', handleSync);
    return () => {
      window.removeEventListener('ebiz_restaurants_updated', handleSync);
      window.removeEventListener('ebiz_users_updated', handleSync);
    };
  }, []);

  // Restaurant Modals (Add & Edit)
  const [showAddRestModal, setShowAddRestModal] = useState(false);
  const [editingRest, setEditingRest] = useState<RestaurantItem | null>(null);
  const [restForm, setRestForm] = useState({ name: '', city: 'Pune', branches: 1, plan: 'Pro', status: 'Active', contact: '+91 ', email: '' });

  // Branch Modals (Add, Edit, View Detail)
  const [showAddBranchModal, setShowAddBranchModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchItem | null>(null);
  const [viewingBranchDetail, setViewingBranchDetail] = useState<BranchItem | null>(null);
  const [branchBrandFilter, setBranchBrandFilter] = useState('ALL');
  const [branchForm, setBranchForm] = useState({
    name: '',
    restaurant: 'Sai Hotel',
    city: 'Pune',
    address: '',
    phone: '+91 ',
    gstin: '27AABCS1429B1Z0',
    tables: 16,
    activeTables: 8,
    staff: 10,
    manager: '',
    managerEmail: '',
    status: 'Open' as 'Open' | 'Closed' | 'Maintenance',
  });

  // Subscription Modals (Add & Edit)
  const [showAddSubModal, setShowAddSubModal] = useState(false);
  const [editingSub, setEditingSub] = useState<SubscriptionItem | null>(null);
  const [subForm, setSubForm] = useState({ restaurant: 'Sai Hotel', plan: 'Professional Plan', amount: 4999, cycle: 'Monthly', nextBilling: 'Nov 30, 2026', status: 'Active' });

  // User Modals (Add & Edit) & Filters
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [userRestaurantFilter, setUserRestaurantFilter] = useState('ALL');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    role: 'BRANCH_MANAGER',
    status: 'Active',
    restaurantName: 'Sai Hotel',
    branchName: 'Main Branch',
  });

  // Delete Safeguard Dialog
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ type: 'restaurant' | 'branch' | 'subscription' | 'user'; id: string; name: string } | null>(null);

  // Settings & Support
  const [supportMessage, setSupportMessage] = useState('');
  const [supportSent, setSupportSent] = useState(false);
  const [roleSettings, setRoleSettings] = useState<RoleSettingsState>(() => loadRoleSettings());
  const [settingsRoleTab, setSettingsRoleTab] = useState<'platform' | 'owner' | 'manager' | 'kitchen' | 'cashier' | 'waiter'>('platform');
  const [platformName, setPlatformName] = useState(() => roleSettings.platform.platformName);
  const [supportEmail, setSupportEmail] = useState(() => roleSettings.platform.supportEmail);
  const [autoBackup, setAutoBackup] = useState(() => roleSettings.platform.autoBackup);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const handleSaveSettings = () => {
    const updated: RoleSettingsState = {
      ...roleSettings,
      platform: {
        ...roleSettings.platform,
        platformName,
        supportEmail,
        autoBackup,
      },
    };
    setRoleSettings(updated);
    saveRoleSettings(updated);
    setSettingsSaved(true);
    showToast('Role configuration saved and synchronized platform-wide.', 'success', 'Settings Synchronized');
    setTimeout(() => setSettingsSaved(false), 3500);
  };

  const handleResetRoleSettings = (roleKey?: keyof RoleSettingsState) => {
    if (roleKey) {
      const resetCategory = { ...roleSettings, [roleKey]: DEFAULT_ROLE_SETTINGS[roleKey] };
      setRoleSettings(resetCategory);
      if (roleKey === 'platform') {
        setPlatformName(DEFAULT_ROLE_SETTINGS.platform.platformName);
        setSupportEmail(DEFAULT_ROLE_SETTINGS.platform.supportEmail);
        setAutoBackup(DEFAULT_ROLE_SETTINGS.platform.autoBackup);
      }
      saveRoleSettings(resetCategory);
      showToast(`${roleKey.toUpperCase()} settings restored to factory defaults.`, 'info');
    } else {
      setRoleSettings(DEFAULT_ROLE_SETTINGS);
      setPlatformName(DEFAULT_ROLE_SETTINGS.platform.platformName);
      setSupportEmail(DEFAULT_ROLE_SETTINGS.platform.supportEmail);
      setAutoBackup(DEFAULT_ROLE_SETTINGS.platform.autoBackup);
      saveRoleSettings(DEFAULT_ROLE_SETTINGS);
      showToast('All role settings restored to factory defaults.', 'info');
    }
  };

  const search = context?.globalSearch || '';

  // Filtered queries
  const filteredRestaurants = useMemo(() => {
    return restaurants.filter(r =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.city.toLowerCase().includes(search.toLowerCase()) ||
      r.plan.toLowerCase().includes(search.toLowerCase())
    );
  }, [restaurants, search]);

  const currentRestaurant = useMemo(() => {
    return restaurants.find(r => r.name === selectedRestaurantBrand) || restaurants[0] || initialRestaurants[0];
  }, [restaurants, selectedRestaurantBrand]);

  const currentBranches = useMemo(() => {
    return branches.filter(b => b.restaurant === currentRestaurant.name);
  }, [branches, currentRestaurant.name]);

  const filteredBranches = useMemo(() => {
    return branches.filter(b => {
      const matchesSearch =
        b.name.toLowerCase().includes(search.toLowerCase()) ||
        b.city.toLowerCase().includes(search.toLowerCase()) ||
        b.restaurant.toLowerCase().includes(search.toLowerCase()) ||
        b.manager.toLowerCase().includes(search.toLowerCase()) ||
        b.address.toLowerCase().includes(search.toLowerCase());
      const matchesBrand = branchBrandFilter === 'ALL' || b.restaurant === branchBrandFilter;
      return matchesSearch && matchesBrand;
    });
  }, [branches, search, branchBrandFilter]);

  const handleToggleBranchStatus = (branchId: string) => {
    setBranches(prev => prev.map(b => {
      if (b.id === branchId) {
        const nextStatus = b.status === 'Open' ? 'Closed' : 'Open';
        showToast(`${b.name} (${b.restaurant}) marked as ${nextStatus}`, 'info');
        return { ...b, status: nextStatus };
      }
      return b;
    }));
  };

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter(s =>
      s.restaurant.toLowerCase().includes(search.toLowerCase()) ||
      s.plan.toLowerCase().includes(search.toLowerCase()) ||
      s.id.toLowerCase().includes(search.toLowerCase())
    );
  }, [subscriptions, search]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        u.role.toLowerCase().includes(search.toLowerCase()) ||
        (u.restaurantName && u.restaurantName.toLowerCase().includes(search.toLowerCase()));
      const matchesRest =
        userRestaurantFilter === 'ALL' ||
        u.restaurantName === userRestaurantFilter ||
        u.role === 'PLATFORM_ADMIN';
      const matchesRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;
      return matchesSearch && matchesRest && matchesRole;
    });
  }, [users, search, userRestaurantFilter, userRoleFilter]);

  // Restaurant Actions (Add, Edit, Delete)
  const handleSaveRestaurant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restForm.name.trim()) return;

    if (editingRest) {
      const updated = restaurants.map(r => r.id === editingRest.id ? { ...r, ...restForm } : r);
      setRestaurants(updated);
      saveManagedRestaurants(updated as unknown as RestaurantProfile[]);
      setEditingRest(null);
      showToast(`Restaurant ${restForm.name} updated successfully`, 'success');
    } else {
      const cleanSlug = restForm.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const newRest: RestaurantItem = {
        id: String(Date.now()).slice(-4),
        ...restForm,
        revenue: 0,
        contact: restForm.contact || '+91 98000 00000',
        email: restForm.email || `owner@${cleanSlug}.test`,
      };
      const updated = [newRest, ...restaurants];
      setRestaurants(updated);
      saveManagedRestaurants(updated as unknown as RestaurantProfile[]);
      setSelectedRestaurantBrand(newRest.name);
      setActiveRestaurant(newRest as unknown as RestaurantProfile);

      // Auto-provision 5 role accounts, default branch, dining tables & inventory
      const provResult = provisionRestaurantInfrastructure(newRest as unknown as RestaurantProfile);

      // Add default branch
      const defaultBranch: BranchItem = {
        id: `B${branches.length + 1}`,
        name: provResult.branchName,
        restaurant: newRest.name,
        city: newRest.city,
        address: `Main Boulevard, ${newRest.city}`,
        phone: newRest.contact,
        gstin: `27AABC${newRest.id}1Z0`,
        tables: 12,
        activeTables: 0,
        staff: 8,
        manager: `${newRest.name} Manager`,
        managerEmail: `manager@${cleanSlug}.test`,
        todaySales: 0,
        todayOrders: 0,
        pendingKot: 0,
        status: 'Open',
        printersOnline: 2,
        kdsOnline: 1,
      };
      setBranches(prev => [...prev, defaultBranch]);

      // Add default subscription
      const defaultSub: SubscriptionItem = {
        id: `SUB-${Math.floor(100 + Math.random() * 900)}`,
        restaurant: newRest.name,
        plan: `${newRest.plan} Plan`,
        amount: newRest.plan === 'Enterprise' ? 14999 : (newRest.plan === 'Pro' ? 4999 : 1999),
        cycle: 'Monthly',
        nextBilling: 'Dec 15, 2026',
        status: 'Active',
      };
      setSubscriptions(prev => {
        const updatedSubs = [defaultSub, ...prev];
        persistSubscriptions(updatedSubs);
        return updatedSubs;
      });

      // Refresh users state with provisioned accounts
      setUsers(getProvisionedAccounts() as unknown as UserItem[]);

      setShowAddRestModal(false);
      showToast(`Registered ${newRest.name}! Auto-provisioned 5 role accounts and isolated tables.`, 'success');

      // Show the credentials modal
      setProvisionedSuccessModal({
        restaurantName: newRest.name,
        branchName: provResult.branchName,
        accounts: provResult.accounts,
      });
    }
    setRestForm({ name: '', city: 'Pune', branches: 1, plan: 'Pro', status: 'Active', contact: '+91 ', email: '' });
  };

  // Branch Actions (Add, Edit, Delete)
  const handleSaveBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchForm.name.trim()) return;

    if (editingBranch) {
      setBranches(branches.map(b => b.id === editingBranch.id ? { ...b, ...branchForm } : b));
      showToast(`Branch ${branchForm.name} updated successfully`, 'success', 'Branch Updated');
      setEditingBranch(null);
    } else {
      const newBranch: BranchItem = {
        id: `B${branches.length + 1}`,
        ...branchForm,
        activeTables: Math.min(branchForm.activeTables, branchForm.tables),
        todaySales: 0,
        todayOrders: 0,
        pendingKot: 0,
        printersOnline: 2,
        kdsOnline: 1,
      };
      setBranches([...branches, newBranch]);
      showToast(`Registered new branch ${newBranch.name} under ${newBranch.restaurant}`, 'success', 'Branch Created');
      setShowAddBranchModal(false);
    }
    setBranchForm({
      name: '',
      restaurant: restaurants[0]?.name || 'Sai Hotel',
      city: 'Pune',
      address: '',
      phone: '+91 ',
      gstin: '27AABCS1429B1Z0',
      tables: 16,
      activeTables: 8,
      staff: 10,
      manager: '',
      managerEmail: '',
      status: 'Open',
    });
  };

  // Subscription Actions (Add, Edit, Delete)
  const handleSaveSubscription = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subForm.restaurant || !subForm.plan.trim()) {
      showToast('Please fill in all subscription details', 'error');
      return;
    }

    if (editingSub) {
      const updated = subscriptions.map((s) => (s.id === editingSub.id ? { ...s, ...subForm } : s));
      setSubscriptions(updated);
      persistSubscriptions(updated);
      setEditingSub(null);
      setShowAddSubModal(false);
      showToast(`Subscription ${editingSub.id} for ${subForm.restaurant} updated successfully`, 'success', 'Subscription Saved');
    } else {
      const newSub: SubscriptionItem = {
        id: `SUB-${Math.floor(100 + Math.random() * 900)}`,
        ...subForm,
      };
      const updated = [newSub, ...subscriptions];
      setSubscriptions(updated);
      persistSubscriptions(updated);
      setShowAddSubModal(false);
      showToast(`Activated new subscription ${newSub.id} for ${newSub.restaurant}`, 'success', 'Subscription Created');
    }
    setSubForm({ restaurant: restaurants[0]?.name || 'Sai Hotel', plan: 'Professional Plan', amount: 4999, cycle: 'Monthly', nextBilling: 'Nov 30, 2026', status: 'Active' });
  };

  // User Actions (Add, Edit, Delete)
  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.name.trim() || !userForm.email.trim()) return;

    if (editingUser) {
      const current = getProvisionedAccounts();
      const updated = current.map(u => u.id === editingUser.id ? {
        ...u,
        name: userForm.name,
        email: userForm.email,
        role: userForm.role as RestaurantAccount['role'],
        status: userForm.status as 'Active' | 'Inactive',
        restaurantName: userForm.restaurantName || u.restaurantName,
        branchName: userForm.branchName || u.branchName,
      } : u);
      saveProvisionedAccounts(updated);
      setUsers(updated as unknown as UserItem[]);
      setEditingUser(null);
      showToast(`User ${userForm.name} updated successfully`, 'success');
    } else {
      const newUser: RestaurantAccount = {
        id: `U-${Date.now().toString().slice(-4)}`,
        label: `${userForm.restaurantName} ${userForm.role}`,
        name: userForm.name,
        email: userForm.email,
        password: 'Password123!',
        role: userForm.role as RestaurantAccount['role'],
        restaurantName: userForm.restaurantName || 'Sai Hotel',
        branchName: userForm.branchName || 'Main Branch',
        status: userForm.status as 'Active' | 'Inactive',
        lastLogin: 'Never',
      };
      const current = getProvisionedAccounts();
      const updated = [...current, newUser];
      saveProvisionedAccounts(updated);
      setUsers(updated as unknown as UserItem[]);
      showToast(`Created ${newUser.role} user: ${newUser.email} (Password: Password123!)`, 'success');
      setShowAddUserModal(false);
    }
    setUserForm({
      name: '',
      email: '',
      role: 'BRANCH_MANAGER',
      status: 'Active',
      restaurantName: restaurants[0]?.name || 'Sai Hotel',
      branchName: 'Main Branch',
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirmation) return;
    const { type, id } = deleteConfirmation;

    if (type === 'restaurant') {
      deleteRestaurantInfrastructure(id);
      setRestaurants(getManagedRestaurants() as unknown as RestaurantItem[]);
      setBranches(branches.filter(b => b.restaurant !== deleteConfirmation.name));
      const updatedSubs = subscriptions.filter((s) => s.restaurant !== deleteConfirmation.name);
      setSubscriptions(updatedSubs);
      persistSubscriptions(updatedSubs);
      setUsers(getProvisionedAccounts() as unknown as UserItem[]);
      showToast(`Restaurant ${deleteConfirmation.name} and provisioned accounts deleted.`, 'info');
    } else if (type === 'branch') {
      setBranches(branches.filter(b => b.id !== id));
      showToast(`Branch ${deleteConfirmation.name} removed`, 'info');
    } else if (type === 'subscription') {
      const updated = subscriptions.filter((s) => s.id !== id);
      setSubscriptions(updated);
      persistSubscriptions(updated);
      showToast(`Subscription ${id} deleted successfully`, 'info', 'Subscription Deleted');
    } else if (type === 'user') {
      const current = getProvisionedAccounts();
      const updated = current.filter(u => u.id !== id);
      saveProvisionedAccounts(updated);
      setUsers(updated as unknown as UserItem[]);
      showToast(`User ${deleteConfirmation.name} removed from directory`, 'info');
    }
    setDeleteConfirmation(null);
  };

  return (
    <>
      <PageHeader
        eyebrow="SUPER ADMIN"
        title={activeTab}
        description={`Manage your enterprise restaurant network and platform operations (${activeTab}).`}
        actionText={
          activeTab === 'Restaurants' ? 'New Restaurant' :
          activeTab === 'Branches' ? 'New Branch' :
          activeTab === 'Subscriptions' ? 'New Subscription' :
          activeTab === 'Users & Roles' ? 'Add User' : undefined
        }
        onAction={() => {
          if (activeTab === 'Restaurants') {
            setEditingRest(null);
            setRestForm({ name: '', city: 'Pune', branches: 1, plan: 'Pro', status: 'Active', contact: '+91 ', email: '' });
            setShowAddRestModal(true);
          } else if (activeTab === 'Branches') {
            setEditingBranch(null);
            setBranchForm({
              name: '',
              restaurant: restaurants[0]?.name || 'Sai Hotel',
              city: 'Pune',
              address: '',
              phone: '+91 ',
              gstin: '27AABCS1429B1Z0',
              tables: 16,
              activeTables: 8,
              staff: 10,
              manager: '',
              managerEmail: '',
              status: 'Open',
            });
            setShowAddBranchModal(true);
          } else if (activeTab === 'Subscriptions') {
            setEditingSub(null);
            setSubForm({ restaurant: restaurants[0]?.name || 'Sai Hotel', plan: 'Professional Plan', amount: 4999, cycle: 'Monthly', nextBilling: 'Nov 30, 2026', status: 'Active' });
            setShowAddSubModal(true);
          } else if (activeTab === 'Users & Roles') {
            setEditingUser(null);
            setUserForm({
              name: '',
              email: '',
              role: 'BRANCH_MANAGER',
              status: 'Active',
              restaurantName: restaurants[0]?.name || 'Sai Hotel',
              branchName: 'Main Outlet',
            });
            setShowAddUserModal(true);
          }
        }}
      >
        {activeTab === 'Dashboard' && (
          <div className="filter-pill">
            <select value={period} onChange={e => setPeriod(e.target.value)}>
              <option value="This Year">This Year</option>
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="All Time">All Time</option>
            </select>
          </div>
        )}
      </PageHeader>

      {/* ================= MODAL: ADD / EDIT RESTAURANT ================= */}
      {(showAddRestModal || editingRest) && (
        <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '16px', padding: '24px', marginBottom: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>
              {editingRest ? `Edit Restaurant: ${editingRest.name}` : 'Register New Restaurant Brand'}
            </h3>
            <button
              onClick={() => { setShowAddRestModal(false); setEditingRest(null); }}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSaveRestaurant} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Restaurant Brand Name</label>
              <input
                placeholder="e.g. Hotel Shivneri"
                value={restForm.name}
                onChange={e => setRestForm({ ...restForm, name: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>HQ City</label>
              <input
                value={restForm.city}
                onChange={e => setRestForm({ ...restForm, city: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Outlets Count</label>
              <input
                type="number"
                min="1"
                value={restForm.branches}
                onChange={e => setRestForm({ ...restForm, branches: Number(e.target.value) })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Subscription Tier</label>
              <select
                value={restForm.plan}
                onChange={e => setRestForm({ ...restForm, plan: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                <option value="Basic">Basic Starter</option>
                <option value="Pro">Professional</option>
                <option value="Enterprise">Enterprise Elite</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Operational Status</label>
              <select
                value={restForm.status}
                onChange={e => setRestForm({ ...restForm, status: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                <option value="Active">Active</option>
                <option value="Trial">Trial</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
              <button type="submit" className="primary-action" style={{ padding: '10px 20px', height: '42px' }}>
                {editingRest ? 'Save Changes' : 'Register Brand'}
              </button>
              <button
                type="button"
                onClick={() => { setShowAddRestModal(false); setEditingRest(null); }}
                style={{ height: '42px', padding: '10px 18px', border: '1px solid #cbd5e1', background: '#f8fafc', borderRadius: '8px', cursor: 'pointer' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT BRANCH ================= */}
      {(showAddBranchModal || editingBranch) && (
        <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '16px', padding: '24px', marginBottom: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>
              {editingBranch ? `Edit Branch: ${editingBranch.name}` : 'Open New Restaurant Branch'}
            </h3>
            <button
              onClick={() => { setShowAddBranchModal(false); setEditingBranch(null); }}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSaveBranch} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Parent Restaurant Brand</label>
              <select
                value={branchForm.restaurant}
                onChange={e => setBranchForm({ ...branchForm, restaurant: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                {restaurants.map(r => (
                  <option key={r.id} value={r.name}>{r.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Branch Name / Area</label>
              <input
                placeholder="e.g. Phoenix Mall Outlet"
                value={branchForm.name}
                onChange={e => setBranchForm({ ...branchForm, name: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>City</label>
              <input
                value={branchForm.city}
                onChange={e => setBranchForm({ ...branchForm, city: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Street Address</label>
              <input
                placeholder="e.g. 1204 FC Road, Deccan Gymkhana"
                value={branchForm.address}
                onChange={e => setBranchForm({ ...branchForm, address: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Store Contact Phone</label>
              <input
                placeholder="+91 98220 11001"
                value={branchForm.phone}
                onChange={e => setBranchForm({ ...branchForm, phone: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>GSTIN Number</label>
              <input
                placeholder="27AABCS1429B1Z1"
                value={branchForm.gstin}
                onChange={e => setBranchForm({ ...branchForm, gstin: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Table Capacity</label>
              <input
                type="number"
                min="1"
                value={branchForm.tables}
                onChange={e => setBranchForm({ ...branchForm, tables: Number(e.target.value) })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Currently Active Tables</label>
              <input
                type="number"
                min="0"
                max={branchForm.tables}
                value={branchForm.activeTables}
                onChange={e => setBranchForm({ ...branchForm, activeTables: Number(e.target.value) })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Floor Crew Staff Count</label>
              <input
                type="number"
                min="1"
                value={branchForm.staff}
                onChange={e => setBranchForm({ ...branchForm, staff: Number(e.target.value) })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>General Manager Name</label>
              <input
                placeholder="Manager Name"
                value={branchForm.manager}
                onChange={e => setBranchForm({ ...branchForm, manager: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Manager Email</label>
              <input
                type="email"
                placeholder="manager@branch.test"
                value={branchForm.managerEmail}
                onChange={e => setBranchForm({ ...branchForm, managerEmail: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Operational Status</label>
              <select
                value={branchForm.status}
                onChange={e => setBranchForm({ ...branchForm, status: e.target.value as any })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', gridColumn: '1 / -1' }}>
              <button type="submit" className="primary-action" style={{ padding: '10px 24px', height: '42px' }}>
                {editingBranch ? 'Save Branch Changes' : 'Register Branch'}
              </button>
              <button
                type="button"
                onClick={() => { setShowAddBranchModal(false); setEditingBranch(null); }}
                style={{ height: '42px', padding: '10px 18px', border: '1px solid #cbd5e1', background: '#f8fafc', borderRadius: '8px', cursor: 'pointer' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL: BRANCH DETAILS INSPECTOR (SUPERADMIN FULL OVERSIGHT) ================= */}
      {viewingBranchDetail && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              maxWidth: '820px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              padding: '28px',
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: '#e52432', background: '#fee2e2', padding: '2px 8px', borderRadius: '4px' }}>
                    {viewingBranchDetail.id}
                  </span>
                  <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>
                    {viewingBranchDetail.restaurant} Brand
                  </span>
                  <span style={{ color: '#cbd5e1' }}>&bull;</span>
                  <span style={{ fontSize: '13px', color: '#64748b' }}>
                    {viewingBranchDetail.city}
                  </span>
                </div>
                <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: '#0f172a' }}>
                  {viewingBranchDetail.name}
                </h2>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    handleToggleBranchStatus(viewingBranchDetail.id);
                    setViewingBranchDetail({
                      ...viewingBranchDetail,
                      status: viewingBranchDetail.status === 'Open' ? 'Closed' : 'Open',
                    });
                  }}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: viewingBranchDetail.status === 'Open' ? '#a7f3d0' : '#fecaca',
                    background: viewingBranchDetail.status === 'Open' ? '#ecfdf5' : '#fef2f2',
                    color: viewingBranchDetail.status === 'Open' ? '#065f46' : '#991b1b',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Power size={14} />
                  Status: {viewingBranchDetail.status} (Toggle)
                </button>
                <button
                  type="button"
                  onClick={() => setViewingBranchDetail(null)}
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
                >
                  <X size={22} />
                </button>
              </div>
            </div>

            {/* Live Operational Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '14px', marginBottom: '22px' }}>
              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Today&apos;s Gross Sales</span>
                <strong style={{ display: 'block', fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>
                  {money(viewingBranchDetail.todaySales)}
                </strong>
                <small style={{ color: '#10b981', fontWeight: 700 }}>Live registered revenue</small>
              </div>
              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Orders Fulfilled</span>
                <strong style={{ display: 'block', fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>
                  {viewingBranchDetail.todayOrders}
                </strong>
                <small style={{ color: '#64748b', fontWeight: 600 }}>Avg: {money(viewingBranchDetail.todayOrders ? Math.round(viewingBranchDetail.todaySales / viewingBranchDetail.todayOrders) : 0)}</small>
              </div>
              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Floor Table Occupancy</span>
                <strong style={{ display: 'block', fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>
                  {viewingBranchDetail.activeTables} / {viewingBranchDetail.tables}
                </strong>
                <small style={{ color: '#d97706', fontWeight: 700 }}>
                  {Math.round((viewingBranchDetail.activeTables / viewingBranchDetail.tables) * 100)}% capacity seated
                </small>
              </div>
              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Pending Kitchen KOTs</span>
                <strong style={{ display: 'block', fontSize: '20px', fontWeight: 800, color: viewingBranchDetail.pendingKot > 5 ? '#dc2626' : '#2563eb', margin: '4px 0' }}>
                  {viewingBranchDetail.pendingKot}
                </strong>
                <small style={{ color: viewingBranchDetail.pendingKot > 5 ? '#dc2626' : '#2563eb', fontWeight: 700 }}>Active ticket queue</small>
              </div>
            </div>

            {/* Address & Store Manager */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '22px' }}>
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: '#0f172a', fontWeight: 700, fontSize: '14px' }}>
                  <MapPin size={16} color="#e52432" /> Outlet Address & Contact
                </div>
                <p style={{ margin: '0 0 6px', fontSize: '13px', color: '#334155', lineHeight: 1.5 }}>
                  {viewingBranchDetail.address}
                </p>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  <strong>Hotline:</strong> {viewingBranchDetail.phone}
                </div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                  <strong>GSTIN:</strong> <span style={{ fontFamily: 'monospace' }}>{viewingBranchDetail.gstin}</span>
                </div>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: '#0f172a', fontWeight: 700, fontSize: '14px' }}>
                  <Users size={16} color="#2563eb" /> Store Leadership & Crew
                </div>
                <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: 700 }}>
                  General Manager: {viewingBranchDetail.manager}
                </div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                  {viewingBranchDetail.managerEmail}
                </div>
                <div style={{ marginTop: '10px', padding: '8px 12px', background: '#f1f5f9', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span>Total Active Floor Crew:</span>
                  <strong style={{ color: '#0f172a' }}>{viewingBranchDetail.staff} Staff Members</strong>
                </div>
              </div>
            </div>

            {/* Hardware & Diagnostics */}
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', marginBottom: '22px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#0f172a', fontWeight: 700, fontSize: '14px' }}>
                <Activity size={16} color="#10b981" /> Terminal & Hardware Infrastructure
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <div style={{ padding: '10px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>POS Billing Terminals</span>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', marginTop: '3px' }}>2 Terminals Active</div>
                </div>
                <div style={{ padding: '10px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>ESC/POS 80mm Printers</span>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#059669', marginTop: '3px' }}>{viewingBranchDetail.printersOnline} Online (Healthy)</div>
                </div>
                <div style={{ padding: '10px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>Kitchen KDS Screens</span>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#059669', marginTop: '3px' }}>{viewingBranchDetail.kdsOnline} Screens Online</div>
                </div>
              </div>
            </div>

            {/* Direct Superadmin Station Jump Launchers */}
            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '18px' }}>
              <span style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.5px' }}>
                Superadmin Station Override & Direct Jump
              </span>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => navigate('/billing')}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0f172a',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <CreditCard size={14} color="#2563eb" />
                  Launch Billing POS
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/kitchen/dashboard')}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0f172a',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <ChefHat size={14} color="#e52432" />
                  Launch Kitchen KDS
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/inventory')}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0f172a',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Store size={14} color="#059669" />
                  Inspect Inventory
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/staff')}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0f172a',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Users size={14} color="#7c3aed" />
                  Inspect Staff
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const b = viewingBranchDetail;
                    setEditingBranch(b);
                    setBranchForm({
                      name: b.name,
                      restaurant: b.restaurant,
                      city: b.city,
                      address: b.address,
                      phone: b.phone,
                      gstin: b.gstin,
                      tables: b.tables,
                      activeTables: b.activeTables,
                      staff: b.staff,
                      manager: b.manager,
                      managerEmail: b.managerEmail,
                      status: b.status,
                    });
                    setViewingBranchDetail(null);
                  }}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#0f172a',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginLeft: 'auto',
                  }}
                >
                  <Edit size={14} />
                  Edit This Branch
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT SUBSCRIPTION ================= */}
      {(showAddSubModal || editingSub) && (
        <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '16px', padding: '24px', marginBottom: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>
              {editingSub ? `Edit Subscription Contract: ${editingSub.id}` : 'Create New Subscription Contract'}
            </h3>
            <button
              onClick={() => { setShowAddSubModal(false); setEditingSub(null); }}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSaveSubscription} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Client Restaurant</label>
              <select
                value={subForm.restaurant}
                onChange={e => setSubForm({ ...subForm, restaurant: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                {restaurants.map(r => (
                  <option key={r.id} value={r.name}>{r.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Plan Tier</label>
              <input
                value={subForm.plan}
                onChange={e => setSubForm({ ...subForm, plan: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Monthly Billing (₹)</label>
              <input
                type="number"
                value={subForm.amount}
                onChange={e => setSubForm({ ...subForm, amount: Number(e.target.value) })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Billing Cycle</label>
              <select
                value={subForm.cycle}
                onChange={e => setSubForm({ ...subForm, cycle: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Annually">Annually</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Next Renewal Date</label>
              <input
                value={subForm.nextBilling}
                onChange={e => setSubForm({ ...subForm, nextBilling: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Status</label>
              <select
                value={subForm.status}
                onChange={e => setSubForm({ ...subForm, status: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                <option value="Active">Active</option>
                <option value="Trial">Trial</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
              <button type="submit" className="primary-action" style={{ padding: '10px 20px', height: '42px' }}>
                {editingSub ? 'Save Subscription' : 'Create Contract'}
              </button>
              <button
                type="button"
                onClick={() => { setShowAddSubModal(false); setEditingSub(null); }}
                style={{ height: '42px', padding: '10px 18px', border: '1px solid #cbd5e1', background: '#f8fafc', borderRadius: '8px', cursor: 'pointer' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT USER ================= */}
      {(showAddUserModal || editingUser) && (
        <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '16px', padding: '24px', marginBottom: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>
              {editingUser ? `Edit User: ${editingUser.name}` : 'Create Platform User & Assign Role'}
            </h3>
            <button
              onClick={() => { setShowAddUserModal(false); setEditingUser(null); }}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSaveUser} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Full Name</label>
              <input
                placeholder="e.g. Ramesh Patil"
                value={userForm.name}
                onChange={e => setUserForm({ ...userForm, name: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Email Address</label>
              <input
                type="email"
                placeholder="user@restaurant.com"
                value={userForm.email}
                onChange={e => setUserForm({ ...userForm, email: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Assigned Restaurant</label>
              <select
                value={userForm.restaurantName}
                onChange={e => setUserForm({ ...userForm, restaurantName: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                {restaurants.map(r => (
                  <option key={r.id} value={r.name}>{r.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Branch Outlet</label>
              <input
                placeholder="e.g. FC Road Outlet"
                value={userForm.branchName}
                onChange={e => setUserForm({ ...userForm, branchName: e.target.value })}
                required
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Platform Role</label>
              <select
                value={userForm.role}
                onChange={e => setUserForm({ ...userForm, role: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                <option value="PLATFORM_ADMIN">Platform Super Admin</option>
                <option value="ORGANIZATION_OWNER">Organization Owner</option>
                <option value="BRANCH_MANAGER">Branch Manager</option>
                <option value="CASHIER">Cashier / Billing POS</option>
                <option value="WAITER">Floor Waiter POS</option>
                <option value="KITCHEN_STAFF">Kitchen KDS Chef</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Account Status</label>
              <select
                value={userForm.status}
                onChange={e => setUserForm({ ...userForm, status: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
              <button type="submit" className="primary-action" style={{ padding: '10px 20px', height: '42px' }}>
                {editingUser ? 'Save User' : 'Create User'}
              </button>
              <button
                type="button"
                onClick={() => { setShowAddUserModal(false); setEditingUser(null); }}
                style={{ height: '42px', padding: '10px 18px', border: '1px solid #cbd5e1', background: '#f8fafc', borderRadius: '8px', cursor: 'pointer' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL: PROVISIONED RESTAURANT CREDENTIALS ================= */}
      {provisionedSuccessModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.7)', display: 'grid', placeItems: 'center', zIndex: 10000, padding: '20px' }}>
          <div style={{ background: '#ffffff', borderRadius: '20px', maxWidth: '640px', width: '100%', padding: '28px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#ecfdf5', color: '#059669', display: 'grid', placeItems: 'center' }}>
                <CheckCircle2 size={28} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#0f172a' }}>
                  {provisionedSuccessModal.restaurantName} Successfully Provisioned!
                </h3>
                <span style={{ fontSize: '13px', color: '#64748b' }}>
                  Primary Outlet: <strong>{provisionedSuccessModal.branchName}</strong> &bull; 5 Role Accounts Active
                </span>
              </div>
            </div>

            <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5, margin: '0 0 16px' }}>
              Initial dining tables (T-01 to T-10) and catalog stock have been isolated for <strong>{provisionedSuccessModal.restaurantName}</strong>. All roles share the default password: <code>Password123!</code>
            </p>

            <div style={{ background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '12px', marginBottom: '20px' }}>
              <div style={{ display: 'grid', gap: '10px' }}>
                {provisionedSuccessModal.accounts.map((acc) => (
                  <div
                    key={acc.id}
                    style={{
                      background: '#ffffff',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <strong style={{ fontSize: '13px', color: '#0f172a' }}>{acc.role}</strong>
                        <span style={{ fontSize: '11px', color: '#64748b' }}>({acc.name})</span>
                      </div>
                      <code style={{ fontSize: '12px', color: '#e52432', fontWeight: 600 }}>{acc.email}</code>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveRestaurantByName(acc.restaurantName);
                        showToast(`Super Admin impersonating ${acc.role} (${acc.name})...`, 'success');
                        if (acc.role === 'ORGANIZATION_OWNER' || acc.role === 'BRANCH_MANAGER') navigate('/owner/dashboard');
                        else if (acc.role === 'WAITER') navigate('/waiter/orders');
                        else if (acc.role === 'CASHIER') navigate('/billing');
                        else if (acc.role === 'KITCHEN_STAFF') navigate('/kitchen/live');
                        setProvisionedSuccessModal(null);
                      }}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: 'none',
                        background: '#0f172a',
                        color: '#ffffff',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <LogIn size={12} /> Launch Station
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  const text = provisionedSuccessModal.accounts.map(a => `${a.role}: ${a.email} | Password123!`).join('\n');
                  navigator.clipboard?.writeText(text);
                  showToast('Credentials copied to clipboard!', 'info');
                }}
                style={{
                  padding: '10px 16px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#334155',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Copy size={14} /> Copy All
              </button>
              <button
                type="button"
                onClick={() => setProvisionedSuccessModal(null)}
                style={{
                  padding: '10px 22px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#e52432',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: DELETE CONFIRMATION ================= */}
      {deleteConfirmation && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', zIndex: 10000, padding: '20px' }}>
          <div style={{ background: '#fff', padding: '28px', borderRadius: '16px', maxWidth: '440px', width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <h3 style={{ margin: '0 0 10px', color: '#dc2626' }}>Confirm Deletion</h3>
            <p style={{ color: '#475569', fontSize: '14px', lineHeight: 1.5, margin: '0 0 20px' }}>
              Are you sure you want to delete <strong>{deleteConfirmation.name}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setDeleteConfirmation(null)}
                style={{ padding: '9px 16px', border: '1px solid #cbd5e1', background: '#f8fafc', borderRadius: '8px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                style={{ padding: '9px 18px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 1: DASHBOARD ================= */}
      {activeTab === 'Dashboard' && (
        <>
          {/* EBIZTECH SERVICE PROVIDER COMMAND CENTER (WATERMELON UI / 21ST.DEV BENTO) */}
          <div
            style={{
              background: '#0a0f1d',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '24px',
              color: '#f8fafc',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 12px 36px -8px rgba(0, 0, 0, 0.5)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: '260px',
                height: '260px',
                background: 'radial-gradient(circle, rgba(227, 30, 36, 0.15) 0%, transparent 70%)',
                pointerEvents: 'none',
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px rgba(16, 185, 129, 0.6)' }} />
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#e31e24', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    ebiZtech Managed Service Provider Console
                  </span>
                </div>
                <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px', color: '#ffffff' }}>
                  Super Admin Management & Station Impersonation Hub
                </h2>
                <p style={{ margin: 0, color: '#94a3b8', fontSize: '13px', maxWidth: '750px', lineHeight: 1.5 }}>
                  Full management authority as the technology service provider. Jump instantly into any tenant station, manage cloud subscriptions, and trigger fleet synchronization.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => {
                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ restaurants, branches, subscriptions, users, exportedAt: new Date().toISOString() }, null, 2));
                    const dl = document.createElement('a');
                    dl.setAttribute("href", dataStr);
                    dl.setAttribute("download", `ebiztech-fleet-backup-${new Date().toISOString().slice(0,10)}.json`);
                    dl.click();
                    showToast('Fleet database snapshot exported safely', 'success');
                  }}
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#f8fafc',
                    padding: '9px 16px',
                    borderRadius: '10px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Download size={14} /> Export Fleet Snapshot
                </button>

                <button
                  type="button"
                  onClick={() => showToast('All 5 cloud tenant nodes synced with 0 dropped frames (latency 3.2ms)', 'success')}
                  style={{
                    background: '#e31e24',
                    border: 'none',
                    color: '#ffffff',
                    padding: '9px 18px',
                    borderRadius: '10px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 14px rgba(227, 30, 36, 0.3)',
                  }}
                >
                  <RefreshCw size={14} /> Sync All Cloud Nodes
                </button>
              </div>
            </div>

            {/* MULTI-RESTAURANT SELECTION & IMPERSONATION SUITE */}
            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '18px', marginTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Store size={15} color="#e31e24" />
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#f8fafc', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Select Restaurant Brand to Oversee & Impersonate:
                  </span>
                </div>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                  Super Admin has unrestricted access to all {restaurants.length} registered restaurants
                </span>
              </div>

              {/* Restaurant Brand Selector Pills */}
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '16px' }}>
                {restaurants.map((r) => {
                  const isSelected = selectedRestaurantBrand === r.name;
                  const branchCount = branches.filter((b) => b.restaurant === r.name).length;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setSelectedRestaurantBrand(r.name);
                        setActiveRestaurantByName(r.name);
                      }}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: isSelected ? '#e31e24' : 'rgba(255, 255, 255, 0.12)',
                        background: isSelected ? 'rgba(227, 30, 36, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                        color: isSelected ? '#f8fafc' : '#94a3b8',
                        fontWeight: 700,
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.18s ease',
                      }}
                    >
                      <span
                        style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '50%',
                          background: isSelected ? '#10b981' : '#64748b',
                        }}
                      />
                      <span>{r.name}</span>
                      <span
                        style={{
                          fontSize: '10px',
                          padding: '1px 6px',
                          borderRadius: '4px',
                          background: isSelected ? '#e31e24' : 'rgba(255, 255, 255, 0.08)',
                          color: '#fff',
                        }}
                      >
                        {branchCount} Outlets
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Managed Restaurant Card */}
              <div
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '12px',
                  padding: '16px 20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                  marginBottom: '18px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '10px',
                      background: '#e31e24',
                      color: '#ffffff',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 800,
                      fontSize: '18px',
                    }}
                  >
                    {currentRestaurant.name[0]}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ fontSize: '16px', color: '#f8fafc' }}>{currentRestaurant.name}</strong>
                      <span
                        style={{
                          fontSize: '11px',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          background: 'rgba(16, 185, 129, 0.15)',
                          color: '#10b981',
                          fontWeight: 700,
                        }}
                      >
                        {currentRestaurant.plan} Plan
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          background: 'rgba(59, 130, 246, 0.15)',
                          color: '#60a5fa',
                          fontWeight: 700,
                        }}
                      >
                        {currentRestaurant.city}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                      Contact: {currentRestaurant.contact} &bull; Email: {currentRestaurant.email} &bull; MTD Revenue:{' '}
                      <strong style={{ color: '#f8fafc' }}>{money(currentRestaurant.revenue)}</strong>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRestaurantByName(currentRestaurant.name);
                      showToast(`Super Admin logged in as ${currentRestaurant.name} Owner`, 'success');
                      navigate('/owner/dashboard');
                    }}
                    style={{
                      background: '#e31e24',
                      color: '#ffffff',
                      border: 'none',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 4px 12px rgba(227, 30, 36, 0.3)',
                    }}
                  >
                    <LogIn size={14} /> Login as {currentRestaurant.name} Owner
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setBranchBrandFilter(currentRestaurant.name);
                      navigate('/super-admin/dashboard?tab=Branches');
                    }}
                    style={{
                      background: 'rgba(255, 255, 255, 0.06)',
                      color: '#f8fafc',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <GitBranch size={14} color="#60a5fa" /> Manage All {currentRestaurant.name} Branches ({currentBranches.length})
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingRest(currentRestaurant);
                      setRestForm({
                        name: currentRestaurant.name,
                        city: currentRestaurant.city,
                        branches: currentRestaurant.branches,
                        plan: currentRestaurant.plan,
                        status: currentRestaurant.status,
                        contact: currentRestaurant.contact,
                        email: currentRestaurant.email,
                      });
                    }}
                    style={{
                      background: 'rgba(255, 255, 255, 0.06)',
                      color: '#f8fafc',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Edit size={14} /> Edit Brand
                  </button>
                </div>
              </div>

              {/* Branches under this Restaurant with Direct Station Launchers */}
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '10px' }}>
                  Branch Outlets & Live Stations under {currentRestaurant.name}:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
                  {currentBranches.map((b) => (
                    <div
                      key={b.id}
                      style={{
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '12px',
                        padding: '14px 16px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <strong style={{ fontSize: '14px', color: '#f8fafc', display: 'block' }}>{b.name}</strong>
                          <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                            {b.city} &bull; {b.activeTables}/{b.tables} Seated &bull; Crew: {b.staff}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleBranchStatus(b.id)}
                          style={{
                            border: 'none',
                            padding: '3px 8px',
                            borderRadius: '12px',
                            fontSize: '10px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            background: b.status === 'Open' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                            color: b.status === 'Open' ? '#10b981' : '#f87171',
                          }}
                        >
                          {b.status}
                        </button>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#cbd5e1' }}>
                        <span>Today&apos;s Sales: <strong style={{ color: '#10b981' }}>{money(b.todaySales)}</strong></span>
                        <span>Manager: {b.manager}</span>
                      </div>

                      {/* Station Launch Bar */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '8px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveRestaurantByName(b.restaurant);
                            showToast(`Super Admin accessing Waiter POS for ${b.name} (${b.restaurant})`, 'info');
                            navigate('/waiter/orders');
                          }}
                          style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '6px',
                            padding: '5px 4px',
                            color: '#10b981',
                            fontSize: '10px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '3px',
                          }}
                          title="Launch Table Waiter POS"
                        >
                          <Utensils size={13} />
                          <span>Waiter</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveRestaurantByName(b.restaurant);
                            showToast(`Super Admin accessing Kitchen KDS for ${b.name} (${b.restaurant})`, 'info');
                            navigate('/kitchen/live');
                          }}
                          style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '6px',
                            padding: '5px 4px',
                            color: '#f59e0b',
                            fontSize: '10px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '3px',
                          }}
                          title="Launch Kitchen Live KDS"
                        >
                          <Flame size={13} />
                          <span>Kitchen</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveRestaurantByName(b.restaurant);
                            showToast(`Super Admin accessing Cashier POS for ${b.name} (${b.restaurant})`, 'info');
                            navigate('/billing');
                          }}
                          style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '6px',
                            padding: '5px 4px',
                            color: '#8b5cf6',
                            fontSize: '10px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '3px',
                          }}
                          title="Launch Cashier Billing POS"
                        >
                          <Receipt size={13} />
                          <span>Cashier</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveRestaurantByName(b.restaurant);
                            showToast(`Super Admin accessing Branch Manager for ${b.name} (${b.restaurant})`, 'info');
                            navigate('/owner/dashboard?tab=Branches');
                          }}
                          style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '6px',
                            padding: '5px 4px',
                            color: '#3b82f6',
                            fontSize: '10px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '3px',
                          }}
                          title="Launch Branch Manager"
                        >
                          <GitBranch size={13} />
                          <span>Manager</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <section className="kpi-grid">
            <article className="kpi-card">
              <div className="kpi-icon red"><Store size={22} /></div>
              <span>Total Restaurants</span>
              <strong>{restaurants.length}</strong>
              <small className="trend up"><TrendingUp size={14} /> +2 this month</small>
            </article>

            <article className="kpi-card">
              <div className="kpi-icon blue"><GitBranch size={22} /></div>
              <span>Active Outlets</span>
              <strong>{branches.length}</strong>
              <small className="trend up"><TrendingUp size={14} /> Across Maharashtra</small>
            </article>

            <article className="kpi-card">
              <div className="kpi-icon violet"><CreditCard size={22} /></div>
              <span>Monthly Recurring Rev</span>
              <strong>₹8,93,000</strong>
              <small className="trend up"><TrendingUp size={14} /> +12.4% vs last period</small>
            </article>

            <article className="kpi-card">
              <div className="kpi-icon green"><CircleCheck size={22} /></div>
              <span>Avg Platform Uptime</span>
              <strong>99.98%</strong>
              <small className="trend up">Enterprise SLA</small>
            </article>
          </section>

          <section className="charts-grid">
            <article className="panel chart-panel">
              <div className="panel-heading">
                <div><h3>Revenue Overview</h3><p>Aggregated billings over the last 12 months</p></div>
                <div className="legend-pills">
                  <span className="pill red">MRR Growth</span>
                  <span className="pill dark">Target</span>
                </div>
              </div>
              <div className="bars-container">
                {revenue.map((val, i) => (
                  <div className="bar-track" key={i}>
                    <div className="bar-fill" style={{ height: `${val}%` }} />
                    <span>{['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i]}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="panel subscription-panel">
              <div className="panel-heading">
                <div><h3>Subscription Plans</h3><p>Distribution across restaurants</p></div>
              </div>
              <div className="distribution">
                <div className="donut"><div><b>{restaurants.length}</b><span>Active brands</span></div></div>
                <div className="legend">
                  {[
                    ['Basic','35%','basic'],
                    ['Professional','45%','professional'],
                    ['Enterprise','20%','enterprise'],
                  ].map(([name,value,color]) => (
                    <div className="legend-line" key={name}>
                      <span><i className={color}/>{name}</span><strong>{value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </section>
        </>
      )}

      {/* ================= TAB 2: RESTAURANTS ================= */}
      {activeTab === 'Restaurants' && (
        <article className="panel table-panel">
          <div className="panel-heading">
            <div>
              <h3>All Registered Restaurants</h3>
              <p>Showing {filteredRestaurants.length} active restaurant accounts</p>
            </div>
            <button
              className="primary-action"
              onClick={() => {
                setEditingRest(null);
                setRestForm({ name: '', city: 'Pune', branches: 1, plan: 'Pro', status: 'Active', contact: '+91 ', email: '' });
                setShowAddRestModal(true);
              }}
            >
              <Plus size={16} /> New Restaurant
            </button>
          </div>
          <div className="table-responsive">
            <table className="restaurant-table">
              <thead>
                <tr>
                  <th>Restaurant Brand</th>
                  <th>Location</th>
                  <th>Branches</th>
                  <th>Subscription</th>
                  <th>Revenue (MTD)</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRestaurants.map(r => (
                  <tr key={r.id}>
                    <td>
                      <div className="restaurant-name">
                        <div className="restaurant-avatar">{r.name[0]}</div>
                        <div>
                          <strong>{r.name}</strong>
                          <small>ID: #{r.id}</small>
                        </div>
                      </div>
                    </td>
                    <td>{r.city}</td>
                    <td><strong>{r.branches}</strong> outlets</td>
                    <td>
                      <span style={{ fontWeight: 600, color: r.plan === 'Enterprise' ? '#7c3aed' : '#2563eb' }}>
                        {r.plan}
                      </span>
                    </td>
                    <td>{money(r.revenue)}</td>
                    <td><span className={`status-pill ${r.status.toLowerCase()}`}>{r.status}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveRestaurantByName(r.name);
                            showToast(`Super Admin logged in as ${r.name} Owner`, 'success');
                            navigate('/owner/dashboard');
                          }}
                          style={{
                            border: '1px solid #cbd5e1',
                            background: '#f8fafc',
                            color: '#0f172a',
                            padding: '6px 10px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                          title={`Login as ${r.name} Owner`}
                        >
                          <LogIn size={13} color="#e31e24" />
                          <span>Login Owner</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setBranchBrandFilter(r.name);
                            navigate('/super-admin/dashboard?tab=Branches');
                          }}
                          style={{
                            border: '1px solid #cbd5e1',
                            background: '#f8fafc',
                            color: '#0f172a',
                            padding: '6px 10px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                          title={`View ${r.name} branches`}
                        >
                          <GitBranch size={13} color="#2563eb" />
                          <span>Branches ({branches.filter(b => b.restaurant === r.name).length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRest(r);
                            setRestForm({ name: r.name, city: r.city, branches: r.branches, plan: r.plan, status: r.status, contact: r.contact, email: r.email });
                          }}
                          style={{ border: 'none', background: '#f1f5f9', padding: '6px 9px', borderRadius: '6px', cursor: 'pointer' }}
                          title="Edit restaurant"
                        >
                          <Edit size={14} color="#2563eb" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmation({ type: 'restaurant', id: r.id, name: r.name })}
                          style={{ border: 'none', background: '#fee2e2', padding: '6px 9px', borderRadius: '6px', cursor: 'pointer' }}
                          title="Delete restaurant"
                        >
                          <Trash2 size={14} color="#dc2626" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}

      {/* ================= TAB 3: BRANCHES (MASTER ENTERPRISE COMMAND & OVERSIGHT) ================= */}
      {activeTab === 'Branches' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Summary Telemetry KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div style={{ background: '#ffffff', padding: '18px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Total Network Outlets</span>
              <div style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>
                {branches.length} Branches
              </div>
              <small style={{ color: '#10b981', fontWeight: 700 }}>
                {branches.filter(b => b.status === 'Open').length} Open &bull; {branches.filter(b => b.status !== 'Open').length} Closed/Maint.
              </small>
            </div>

            <div style={{ background: '#ffffff', padding: '18px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Combined Today Sales</span>
              <div style={{ fontSize: '26px', fontWeight: 800, color: '#059669', margin: '4px 0' }}>
                {money(branches.reduce((acc, b) => acc + (b.todaySales || 0), 0))}
              </div>
              <small style={{ color: '#059669', fontWeight: 600 }}>Across all active franchises</small>
            </div>

            <div style={{ background: '#ffffff', padding: '18px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>System Table Capacity</span>
              <div style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>
                {branches.reduce((acc, b) => acc + (b.activeTables || 0), 0)} / {branches.reduce((acc, b) => acc + (b.tables || 0), 0)}
              </div>
              <small style={{ color: '#d97706', fontWeight: 700 }}>Active tables currently seated</small>
            </div>

            <div style={{ background: '#ffffff', padding: '18px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Active Kitchen Load</span>
              <div style={{ fontSize: '26px', fontWeight: 800, color: '#2563eb', margin: '4px 0' }}>
                {branches.reduce((acc, b) => acc + (b.pendingKot || 0), 0)} KOTs
              </div>
              <small style={{ color: '#2563eb', fontWeight: 600 }}>Live cooking orders queued</small>
            </div>
          </div>

          {/* Master Table Panel */}
          <article className="panel table-panel">
            <div className="panel-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                  Enterprise Branch Command Network
                </h3>
                <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '13px' }}>
                  Superadmin master management: review live telemetry, jump to station POS/KDS, update layouts, or toggle branch operational state.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                {/* Brand Filter */}
                <select
                  value={branchBrandFilter}
                  onChange={e => setBranchBrandFilter(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    background: '#ffffff',
                    color: '#334155',
                    outline: 'none',
                  }}
                >
                  <option value="ALL">All Restaurant Brands ({branches.length})</option>
                  {restaurants.map(r => (
                    <option key={r.id} value={r.name}>{r.name}</option>
                  ))}
                </select>

                <button
                  className="primary-action"
                  onClick={() => {
                    setEditingBranch(null);
                    setBranchForm({
                      name: '',
                      restaurant: branchBrandFilter !== 'ALL' ? branchBrandFilter : (restaurants[0]?.name || 'Sai Hotel'),
                      city: 'Pune',
                      address: '',
                      phone: '+91 ',
                      gstin: '27AABCS1429B1Z0',
                      tables: 16,
                      activeTables: 8,
                      staff: 10,
                      manager: '',
                      managerEmail: '',
                      status: 'Open',
                    });
                    setShowAddBranchModal(true);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '8px' }}
                >
                  <Plus size={16} /> Register New Branch
                </button>
              </div>
            </div>

            <div className="table-responsive">
              <table className="restaurant-table">
                <thead>
                  <tr>
                    <th>Branch Outlet</th>
                    <th>Brand & City</th>
                    <th>Today&apos;s Live Sales</th>
                    <th>Table Occupancy</th>
                    <th>Crew</th>
                    <th>Manager Contact</th>
                    <th>Operating Status</th>
                    <th style={{ textAlign: 'right' }}>Superadmin Controls</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBranches.map(b => (
                    <tr key={b.id} style={{ transition: 'background 0.15s ease' }}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <strong style={{ color: '#0f172a', fontSize: '14px' }}>{b.name}</strong>
                          <small style={{ color: '#64748b', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                            <MapPin size={11} color="#94a3b8" /> {b.address || `${b.city} Outlet`}
                          </small>
                        </div>
                      </td>
                      <td>
                        <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: '4px', background: '#f1f5f9', color: '#334155', fontSize: '11px', fontWeight: 700 }}>
                          {b.restaurant}
                        </span>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{b.city}</div>
                      </td>
                      <td>
                        <strong style={{ color: '#0f172a', fontSize: '14px' }}>{money(b.todaySales)}</strong>
                        <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 600 }}>{b.todayOrders} orders</div>
                      </td>
                      <td>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>
                          {b.activeTables} / {b.tables} Seated
                        </div>
                        <div style={{ width: '80px', height: '4px', background: '#e2e8f0', borderRadius: '2px', marginTop: '4px', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min(100, Math.round((b.activeTables / b.tables) * 100))}%`, height: '100%', background: '#d97706' }} />
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#334155' }}>{b.staff}</span>
                        <small style={{ color: '#64748b', display: 'block', fontSize: '10px' }}>Staff Crew</small>
                      </td>
                      <td>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>{b.manager}</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>{b.phone}</div>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleToggleBranchStatus(b.id)}
                          title="Click to toggle branch operational status"
                          style={{
                            border: 'none',
                            padding: '4px 10px',
                            borderRadius: '20px',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: b.status === 'Open' ? '#ecfdf5' : '#fef2f2',
                            color: b.status === 'Open' ? '#065f46' : '#991b1b',
                          }}
                        >
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: b.status === 'Open' ? '#10b981' : '#ef4444' }} />
                          {b.status}
                        </button>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          {/* Inspect / Full Details */}
                          <button
                            type="button"
                            onClick={() => setViewingBranchDetail(b)}
                            style={{
                              border: '1px solid #cbd5e1',
                              background: '#ffffff',
                              color: '#0f172a',
                              padding: '5px 8px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11px',
                              fontWeight: 700,
                            }}
                            title="Inspect complete branch operational telemetry & details"
                          >
                            <Eye size={13} color="#2563eb" />
                            Details
                          </button>

                          {/* Quick Jump: Billing POS */}
                          <button
                            type="button"
                            onClick={() => {
                              setActiveRestaurantByName(b.restaurant);
                              showToast(`Launching Billing Station for ${b.name}...`, 'info');
                              navigate('/billing');
                            }}
                            style={{
                              border: '1px solid #e2e8f0',
                              background: '#f8fafc',
                              color: '#334155',
                              padding: '5px 7px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                            }}
                            title="Launch Billing Station POS"
                          >
                            <CreditCard size={13} color="#2563eb" />
                          </button>

                          {/* Quick Jump: Kitchen KDS */}
                          <button
                            type="button"
                            onClick={() => {
                              setActiveRestaurantByName(b.restaurant);
                              showToast(`Launching Kitchen KDS for ${b.name}...`, 'info');
                              navigate('/kitchen/live');
                            }}
                            style={{
                              border: '1px solid #e2e8f0',
                              background: '#f8fafc',
                              color: '#334155',
                              padding: '5px 7px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                            }}
                            title="Launch Kitchen Display System (KDS)"
                          >
                            <ChefHat size={13} color="#e52432" />
                          </button>

                          {/* Quick Jump: Store Inventory */}
                          <button
                            type="button"
                            onClick={() => {
                              setActiveRestaurantByName(b.restaurant);
                              showToast(`Accessing Store Inventory for ${b.name}...`, 'info');
                              navigate('/inventory');
                            }}
                            style={{
                              border: '1px solid #e2e8f0',
                              background: '#f8fafc',
                              color: '#334155',
                              padding: '5px 7px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                            }}
                            title="Manage Raw Material Inventory"
                          >
                            <Store size={13} color="#059669" />
                          </button>

                          {/* Edit Branch */}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBranch(b);
                              setBranchForm({
                                name: b.name,
                                restaurant: b.restaurant,
                                city: b.city,
                                address: b.address,
                                phone: b.phone,
                                gstin: b.gstin,
                                tables: b.tables,
                                activeTables: b.activeTables,
                                staff: b.staff,
                                manager: b.manager,
                                managerEmail: b.managerEmail,
                                status: b.status,
                              });
                            }}
                            style={{
                              border: '1px solid #cbd5e1',
                              background: '#f1f5f9',
                              color: '#2563eb',
                              padding: '5px 7px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                            }}
                            title="Edit branch parameters"
                          >
                            <Edit size={13} />
                          </button>

                          {/* Delete Branch */}
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmation({ type: 'branch', id: b.id, name: b.name })}
                            style={{
                              border: '1px solid #fee2e2',
                              background: '#fef2f2',
                              color: '#dc2626',
                              padding: '5px 7px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                            }}
                            title="Delete branch from network"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </div>
      )}

      {/* ================= TAB 4: SUBSCRIPTIONS ================= */}
      {activeTab === 'Subscriptions' && (
        <article className="panel table-panel">
          <div className="panel-heading">
            <div>
              <h3>Subscription & Billing Contracts</h3>
              <p>Manage SaaS tiers, monthly renewals and billing status</p>
            </div>
            <button
              className="primary-action"
              onClick={() => {
                setEditingSub(null);
                setSubForm({ restaurant: restaurants[0]?.name || 'Sai Hotel', plan: 'Professional Plan', amount: 4999, cycle: 'Monthly', nextBilling: 'Nov 30, 2026', status: 'Active' });
                setShowAddSubModal(true);
              }}
            >
              <Plus size={16} /> New Subscription
            </button>
          </div>
          <div className="table-responsive">
            <table className="restaurant-table">
              <thead>
                <tr>
                  <th>Contract ID</th>
                  <th>Client Restaurant</th>
                  <th>Plan Tier</th>
                  <th>Amount</th>
                  <th>Cycle</th>
                  <th>Renewal Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubscriptions.map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.id}</strong></td>
                    <td><strong>{s.restaurant}</strong></td>
                    <td><span style={{ fontWeight: 600 }}>{s.plan}</span></td>
                    <td><strong>{money(s.amount)}</strong></td>
                    <td>{s.cycle}</td>
                    <td>{s.nextBilling}</td>
                    <td><span className={`status-pill ${s.status === 'Active' ? 'active' : 'trial'}`}>{s.status}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        onClick={() => {
                          setEditingSub(s);
                          setSubForm({ restaurant: s.restaurant, plan: s.plan, amount: s.amount, cycle: s.cycle, nextBilling: s.nextBilling, status: s.status });
                          setShowAddSubModal(true);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        style={{ border: 'none', background: '#f1f5f9', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', marginRight: '6px' }}
                        title="Edit subscription"
                      >
                        <Edit size={15} color="#2563eb" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmation({ type: 'subscription', id: s.id, name: `${s.restaurant} - ${s.plan}` })}
                        style={{ border: 'none', background: '#fee2e2', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer' }}
                        title="Delete subscription"
                      >
                        <Trash2 size={15} color="#dc2626" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}

      {/* ================= TAB 5: ORDERS ================= */}
      {activeTab === 'Orders' && (
        <article className="panel table-panel">
          <div className="panel-heading">
            <div>
              <h3>Central Live Orders Feed</h3>
              <p>Aggregated POS order activity across connected restaurants</p>
            </div>
          </div>
          <div className="table-responsive">
            <table className="restaurant-table">
              <thead>
                <tr>
                  <th>Order Ref</th>
                  <th>Restaurant & Outlet</th>
                  <th>Order Items</th>
                  <th>Bill Total</th>
                  <th>Payment</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td><strong>{o.id}</strong></td>
                    <td><strong>{o.restaurant}</strong> <small>({o.branch})</small></td>
                    <td>{o.items}</td>
                    <td><strong>{money(o.total)}</strong></td>
                    <td><span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '11px', background: '#f1f5f9', fontWeight: 600 }}>{o.payment}</span></td>
                    <td>{o.time}</td>
                    <td>
                      <span className={`status-pill ${o.status === 'Completed' ? 'active' : o.status === 'Served' ? 'basic' : 'trial'}`}>
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}

      {/* ================= TAB 6: USERS & ROLES ================= */}
      {activeTab === 'Users & Roles' && (
        <article className="panel table-panel">
          <div className="panel-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <h3>System Users &amp; Access Control</h3>
              <p>Directory of all provisioned credentials across restaurants ({filteredUsers.length} users active)</p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {/* Brand Filter */}
              <select
                value={userRestaurantFilter}
                onChange={(e) => setUserRestaurantFilter(e.target.value)}
                style={{
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#0f172a',
                }}
              >
                <option value="ALL">All Restaurant Brands</option>
                {restaurants.map((r) => (
                  <option key={r.id} value={r.name}>{r.name}</option>
                ))}
              </select>

              {/* Role Filter */}
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                style={{
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#0f172a',
                }}
              >
                <option value="ALL">All Roles</option>
                <option value="PLATFORM_ADMIN">Platform Super Admin</option>
                <option value="ORGANIZATION_OWNER">Organization Owner</option>
                <option value="BRANCH_MANAGER">Branch Manager</option>
                <option value="CASHIER">Cashier / Billing</option>
                <option value="WAITER">Floor Waiter</option>
                <option value="KITCHEN_STAFF">Kitchen Chef</option>
              </select>

              <button
                className="primary-action"
                onClick={() => {
                  setEditingUser(null);
                  setUserForm({
                    name: '',
                    email: '',
                    role: 'BRANCH_MANAGER',
                    status: 'Active',
                    restaurantName: restaurants[0]?.name || 'Sai Hotel',
                    branchName: 'Main Branch',
                  });
                  setShowAddUserModal(true);
                }}
              >
                <Plus size={16} /> Add User
              </button>
            </div>
          </div>
          <div className="table-responsive">
            <table className="restaurant-table">
              <thead>
                <tr>
                  <th>User Profile</th>
                  <th>Email Address</th>
                  <th>Assigned Brand &amp; Branch</th>
                  <th>Role</th>
                  <th>Account Status</th>
                  <th>Last Session</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div className="restaurant-name">
                        <div className="restaurant-avatar" style={{ background: '#e0e7ff', color: '#4338ca' }}>
                          {u.name[0]}
                        </div>
                        <div>
                          <strong>{u.name}</strong>
                          <small style={{ color: '#64748b', display: 'block' }}>ID: {u.id}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <code>{u.email}</code>
                    </td>
                    <td>
                      <strong style={{ fontSize: '13px', color: '#0f172a', display: 'block' }}>
                        {u.restaurantName || 'All Brands'}
                      </strong>
                      <small style={{ color: '#64748b' }}>{u.branchName || 'Global'}</small>
                    </td>
                    <td>
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: '11px',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          background:
                            u.role === 'PLATFORM_ADMIN' ? '#fee2e2' :
                            u.role === 'ORGANIZATION_OWNER' ? '#fef3c7' :
                            u.role === 'BRANCH_MANAGER' ? '#e0e7ff' :
                            u.role === 'CASHIER' ? '#ede9fe' :
                            u.role === 'WAITER' ? '#dcfce7' : '#ffedd5',
                          color:
                            u.role === 'PLATFORM_ADMIN' ? '#dc2626' :
                            u.role === 'ORGANIZATION_OWNER' ? '#d97706' :
                            u.role === 'BRANCH_MANAGER' ? '#4338ca' :
                            u.role === 'CASHIER' ? '#7c3aed' :
                            u.role === 'WAITER' ? '#16a34a' : '#ea580c',
                        }}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td><span className="status-pill active">{u.status}</span></td>
                    <td>{u.lastLogin || 'Recent'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        {/* Quick Jump / Impersonate Station */}
                        {u.role !== 'PLATFORM_ADMIN' && u.restaurantName && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveRestaurantByName(u.restaurantName!);
                              showToast(`Super Admin launching ${u.role} (${u.name}) for ${u.restaurantName}...`, 'success');
                              if (u.role === 'ORGANIZATION_OWNER' || u.role === 'BRANCH_MANAGER') navigate('/owner/dashboard');
                              else if (u.role === 'WAITER') navigate('/waiter/orders');
                              else if (u.role === 'CASHIER') navigate('/billing');
                              else if (u.role === 'KITCHEN_STAFF') navigate('/kitchen/live');
                            }}
                            style={{
                              border: '1px solid #cbd5e1',
                              background: '#f8fafc',
                              color: '#0f172a',
                              padding: '5px 8px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11px',
                              fontWeight: 700,
                            }}
                            title={`Launch station for ${u.name}`}
                          >
                            <LogIn size={12} color="#e52432" />
                            Launch
                          </button>
                        )}

                        <button
                          onClick={() => {
                            setEditingUser(u);
                            setUserForm({
                              name: u.name,
                              email: u.email,
                              role: u.role,
                              status: u.status,
                              restaurantName: u.restaurantName || restaurants[0]?.name || 'Sai Hotel',
                              branchName: u.branchName || 'Main Branch',
                            });
                            setShowAddUserModal(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          style={{ border: 'none', background: '#f1f5f9', padding: '6px 8px', borderRadius: '6px', cursor: 'pointer' }}
                          title="Edit user"
                        >
                          <Edit size={14} color="#2563eb" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmation({ type: 'user', id: u.id, name: u.name })}
                          style={{ border: 'none', background: '#fee2e2', padding: '6px 8px', borderRadius: '6px', cursor: 'pointer' }}
                          title="Delete user"
                        >
                          <Trash2 size={14} color="#dc2626" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}

      {/* ================= TAB 7: REPORTS ================= */}
      {activeTab === 'Reports' && (
        <div style={{ display: 'grid', gap: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <div style={{ background: '#fff', padding: '20px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '13px', color: '#64748b' }}>Gross Annual Run Rate</span>
              <strong style={{ display: 'block', fontSize: '26px', margin: '6px 0' }}>₹1,49,76,000</strong>
              <small style={{ color: '#16a34a' }}>+18.4% YoY</small>
            </div>
            <div style={{ background: '#fff', padding: '20px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '13px', color: '#64748b' }}>Avg Revenue Per Restaurant</span>
              <strong style={{ display: 'block', fontSize: '26px', margin: '6px 0' }}>₹9,750 / mo</strong>
              <small style={{ color: '#2563eb' }}>Across all tiers</small>
            </div>
            <div style={{ background: '#fff', padding: '20px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '13px', color: '#64748b' }}>Total Processed Orders</span>
              <strong style={{ display: 'block', fontSize: '26px', margin: '6px 0' }}>84,219</strong>
              <small style={{ color: '#16a34a' }}>3.2% error rate</small>
            </div>
          </div>

          <article className="panel table-panel">
            <div className="panel-heading">
              <div>
                <h3>Financial & Operational Reports</h3>
                <p>Select report to download CSV / Excel statement</p>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', padding: '10px 0' }}>
              {[
                { name: 'Monthly Tax & GST Summary', size: '2.4 MB', date: 'October 2026' },
                { name: 'Franchise Sales Breakdown', size: '4.8 MB', date: 'Q3 2026' },
                { name: 'POS Transaction Audit Trail', size: '12.1 MB', date: 'Daily Log' },
                { name: 'Subscription Churn Analysis', size: '840 KB', date: 'YTD 2026' },
              ].map((rep, idx) => (
                <div key={idx} style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong style={{ display: 'block', fontSize: '14px' }}>{rep.name}</strong>
                    <small style={{ color: '#64748b' }}>{rep.date} &bull; {rep.size}</small>
                  </div>
                  <button
                    onClick={() => showToast(`Export statement for ${rep.name} generated successfully`, 'success', 'SaaS Platform Audit')}
                    style={{ border: 'none', background: '#fff', borderStyle: 'solid', borderWidth: '1px', borderColor: '#cbd5e1', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600 }}
                  >
                    <Download size={14} /> Export
                  </button>
                </div>
              ))}
            </div>
          </article>
        </div>
      )}

      {/* ================= TAB 8: SUPPORT ================= */}
      {activeTab === 'Support' && (
        <article className="panel table-panel" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div className="panel-heading">
            <div>
              <h3>Enterprise Helpdesk & Support</h3>
              <p>Direct priority support channel for platform assistance</p>
            </div>
          </div>
          <div style={{ padding: '10px 0' }}>
            {supportSent ? (
              <div style={{ padding: '24px', background: '#ecfdf5', borderRadius: '12px', border: '1px solid #a7f3d0', color: '#065f46', textAlign: 'center' }}>
                <CheckCircle2 size={36} color="#059669" style={{ margin: '0 auto 10px' }} />
                <h4 style={{ margin: '0 0 6px' }}>Support Ticket Created</h4>
                <p style={{ margin: 0, fontSize: '14px' }}>Ticket #EBZ-8492 has been dispatched to our engineering team.</p>
                <button
                  onClick={() => setSupportSent(false)}
                  style={{ marginTop: '16px', padding: '8px 16px', background: '#059669', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
                >
                  Create Another Ticket
                </button>
              </div>
            ) : (
              <form onSubmit={e => { e.preventDefault(); setSupportSent(true); setSupportMessage(''); }} style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Subject</label>
                  <input required placeholder="e.g. Printer integration inquiry or branch configuration issue" style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Describe Issue / Request</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Provide details of your support request..."
                    value={supportMessage}
                    onChange={e => setSupportMessage(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', resize: 'vertical' }}
                  />
                </div>
                <button type="submit" className="primary-action" style={{ justifySelf: 'start', padding: '12px 24px' }}>
                  Submit Priority Ticket
                </button>
              </form>
            )}
          </div>
        </article>
      )}

      {/* ================= TAB 9: SETTINGS ================= */}
      {activeTab === 'Settings' && (
        <article className="panel table-panel" style={{ maxWidth: '1100px', margin: '0 auto', width: '100%' }}>
          <div className="panel-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#ef4444' }}>
                ROLE-BASED GOVERNANCE & TERMINAL POLICIES
              </span>
              <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '4px 0 6px' }}>
                Enterprise Settings & Role Configuration
              </h3>
              <p style={{ margin: 0, color: '#64748b', fontSize: '13.5px' }}>
                Configure security boundaries, fiscal rules, SLA thresholds, and hardware triggers tailored for each operational persona.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => handleResetRoleSettings(settingsRoleTab)}
                className="action-button secondary-btn"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', fontSize: '13px' }}
                title="Restore active role tab to factory defaults"
              >
                <RefreshCw size={14} /> Reset Tab Defaults
              </button>
              <button
                type="button"
                onClick={handleSaveSettings}
                className="primary-action"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 18px', fontSize: '13px', fontWeight: 700 }}
              >
                <Save size={15} /> Save All Changes
              </button>
            </div>
          </div>

          {settingsSaved && (
            <div style={{ margin: '16px 0 20px', padding: '14px 18px', background: '#ecfdf5', borderRadius: '10px', border: '1px solid #a7f3d0', color: '#065f46', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600, fontSize: '14px' }}>
              <CheckCircle2 size={18} />
              Configuration saved and synchronized across all active restaurant stations and cloud nodes.
            </div>
          )}

          {/* Role Navigation Strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px', margin: '20px 0 28px' }}>
            {[
              { id: 'platform', label: 'Platform SaaS', sub: 'Super Admin', icon: Shield },
              { id: 'owner', label: 'Legal & Tax', sub: 'Restaurant Owner', icon: Building },
              { id: 'manager', label: 'Floor & Shifts', sub: 'Branch Manager', icon: Clock },
              { id: 'kitchen', label: 'Kitchen KDS', sub: 'Chef / Kitchen', icon: ChefHat },
              { id: 'cashier', label: 'Billing & POS', sub: 'Cashier Desk', icon: Printer },
              { id: 'waiter', label: 'Handheld POS', sub: 'Service Captain', icon: Smartphone },
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = settingsRoleTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSettingsRoleTab(tab.id as typeof settingsRoleTab)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: isActive ? '1px solid #0f172a' : '1px solid #e2e8f0',
                    background: isActive ? '#0f172a' : '#ffffff',
                    color: isActive ? '#ffffff' : '#334155',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                    boxShadow: isActive ? '0 4px 12px rgba(15, 23, 42, 0.15)' : 'none',
                  }}
                >
                  <TabIcon size={18} color={isActive ? '#ef4444' : '#64748b'} />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, lineHeight: 1.2 }}>{tab.label}</div>
                    <div style={{ fontSize: '11px', color: isActive ? '#94a3b8' : '#64748b', marginTop: '2px' }}>{tab.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Tab 1: PLATFORM_ADMIN */}
          {settingsRoleTab === 'platform' && (
            <div style={{ display: 'grid', gap: '22px' }}>
              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Shield size={16} color="#ef4444" /> System Identity & Global White-Labeling
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Platform Name</label>
                    <input
                      value={platformName}
                      onChange={e => setPlatformName(e.target.value)}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Platform Admin Notification Email</label>
                    <input
                      type="email"
                      value={supportEmail}
                      onChange={e => setSupportEmail(e.target.value)}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Enterprise Support SLA Line</label>
                    <input
                      value={roleSettings.platform.supportPhone}
                      onChange={e => setRoleSettings({ ...roleSettings, platform: { ...roleSettings.platform, supportPhone: e.target.value } })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Activity size={16} color="#ef4444" /> Cloud Infrastructure & Disaster Recovery
                </h4>
                <div style={{ display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Enable Automated Nightly Backups to Cloud Storage</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Snapshots encrypted at rest with AES-256 and replicated across secondary regions.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAutoBackup(!autoBackup)}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: autoBackup ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: autoBackup ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        Emergency Maintenance Mode <span style={{ fontSize: '11px', padding: '2px 6px', background: '#fee2e2', color: '#991b1b', borderRadius: '4px', fontWeight: 700 }}>CRITICAL</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Terminates non-admin sessions and broadcasts a friendly maintenance banner to floor staff.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, platform: { ...roleSettings.platform, maintenanceMode: !roleSettings.platform.maintenanceMode } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.platform.maintenanceMode ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.platform.maintenanceMode ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginTop: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Backup Frequency</label>
                    <select
                      value={roleSettings.platform.backupFrequency}
                      onChange={e => setRoleSettings({ ...roleSettings, platform: { ...roleSettings.platform, backupFrequency: e.target.value as any } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="Daily 03:00 AM">Daily 03:00 AM IST</option>
                      <option value="Every 6 Hours">Every 6 Hours</option>
                      <option value="Real-time WAL">Real-time WAL Streaming</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Inactivity Session Timeout</label>
                    <select
                      value={roleSettings.platform.sessionTimeout}
                      onChange={e => setRoleSettings({ ...roleSettings, platform: { ...roleSettings.platform, sessionTimeout: e.target.value as any } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="15m">15 Minutes</option>
                      <option value="30m">30 Minutes (Recommended)</option>
                      <option value="60m">60 Minutes</option>
                      <option value="Never">Never (POS Kiosk Mode)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Max Branches / Tenant</label>
                    <input
                      type="number"
                      value={roleSettings.platform.maxBranchesPerTenant}
                      onChange={e => setRoleSettings({ ...roleSettings, platform: { ...roleSettings.platform, maxBranchesPerTenant: Number(e.target.value) } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Base Currency</label>
                    <select
                      value={roleSettings.platform.defaultCurrency}
                      onChange={e => setRoleSettings({ ...roleSettings, platform: { ...roleSettings.platform, defaultCurrency: e.target.value as any } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="INR (₹)">INR (₹) - Indian Rupee</option>
                      <option value="USD ($)">USD ($) - US Dollar</option>
                      <option value="EUR (€)">EUR (€) - Euro</option>
                      <option value="AED (د.إ)">AED (د.إ) - UAE Dirham</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: ORGANIZATION_OWNER */}
          {settingsRoleTab === 'owner' && (
            <div style={{ display: 'grid', gap: '22px' }}>
              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Building size={16} color="#ef4444" /> Legal Entity & FSSAI Business Profile
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Brand / Trade Name</label>
                    <input
                      value={roleSettings.owner.restaurantName}
                      onChange={e => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, restaurantName: e.target.value } })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Registered Legal Entity Name</label>
                    <input
                      value={roleSettings.owner.legalEntity}
                      onChange={e => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, legalEntity: e.target.value } })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>15-Digit GSTIN Number</label>
                    <input
                      value={roleSettings.owner.gstin}
                      onChange={e => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, gstin: e.target.value.toUpperCase() } })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', fontFamily: 'monospace' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>14-Digit FSSAI License Number</label>
                    <input
                      value={roleSettings.owner.fssaiLicense}
                      onChange={e => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, fssaiLicense: e.target.value } })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', fontFamily: 'monospace' }}
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Registered Head Office Address</label>
                    <input
                      value={roleSettings.owner.registeredAddress}
                      onChange={e => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, registeredAddress: e.target.value } })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Receipt size={16} color="#ef4444" /> Tax Compliance & Fiscal Numbering
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>GST Tax Regime</label>
                    <select
                      value={roleSettings.owner.gstTaxRegime}
                      onChange={e => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, gstTaxRegime: e.target.value as any } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="5% Composite (No ITC)">5% Composite (2.5% CGST + 2.5% SGST)</option>
                      <option value="18% Regular GST">18% Regular GST (AC Dine-in with ITC)</option>
                      <option value="0% Tax Exempt">0% Tax Exempt (SEZ / Institutional)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Discretionary Service Charge</label>
                    <select
                      value={roleSettings.owner.serviceChargeRate}
                      onChange={e => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, serviceChargeRate: Number(e.target.value) } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="0">0% (Disabled - CCPA Guideline)</option>
                      <option value="5">5% (Optional Discretionary)</option>
                      <option value="10">10% (Large Parties & Banquet)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Invoice Series Prefix</label>
                    <input
                      value={roleSettings.owner.invoicePrefix}
                      onChange={e => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, invoicePrefix: e.target.value } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', fontFamily: 'monospace' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Invoice Round-off Method</label>
                    <select
                      value={roleSettings.owner.roundOffMode}
                      onChange={e => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, roundOffMode: e.target.value as any } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="Nearest ₹1">Nearest ₹1 (Commercial Std)</option>
                      <option value="Floor (Down)">Floor Round Down</option>
                      <option value="Ceiling (Up)">Ceiling Round Up</option>
                      <option value="Exact Decimals">Exact 2 Decimals (No Rounding)</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginTop: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Mandatory Customer Mobile for Invoices Exceeding ₹500</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Prompts cashier for 10-digit mobile number for audit trail and digital WhatsApp receipt dispatch.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, owner: { ...roleSettings.owner, mandatoryCustomerPhone: !roleSettings.owner.mandatoryCustomerPhone } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.owner.mandatoryCustomerPhone ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.owner.mandatoryCustomerPhone ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: BRANCH_MANAGER */}
          {settingsRoleTab === 'manager' && (
            <div style={{ display: 'grid', gap: '22px' }}>
              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Clock size={16} color="#ef4444" /> Table Turn & Floor Speed of Service (SOS)
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Table Squatting Alert Threshold</label>
                    <select
                      value={roleSettings.manager.tableSquatAlertMin}
                      onChange={e => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, tableSquatAlertMin: Number(e.target.value) } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="45">45 Minutes (Fast Casual)</option>
                      <option value="60">60 Minutes (Standard Dine-in)</option>
                      <option value="90">90 Minutes (Fine Dining / Lounge)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Shift Opening Time</label>
                    <input
                      type="time"
                      value={roleSettings.manager.openingShiftTime}
                      onChange={e => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, openingShiftTime: e.target.value } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Shift Closing Cutoff</label>
                    <input
                      type="time"
                      value={roleSettings.manager.closingShiftTime}
                      onChange={e => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, closingShiftTime: e.target.value } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Mandatory Guest Cover Count on Seating</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Captains must punch number of guests before adding dishes to calculate average spend per cover (APC).</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, mandatoryGuestCovers: !roleSettings.manager.mandatoryGuestCovers } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.manager.mandatoryGuestCovers ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.manager.mandatoryGuestCovers ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Auto-Release Table to Available on Bill Settlement</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Instantly marks table green in floor map once cashier confirms cash/card/UPI payment.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, autoReleaseTableOnBill: !roleSettings.manager.autoReleaseTableOnBill } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.manager.autoReleaseTableOnBill ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.manager.autoReleaseTableOnBill ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Lock size={16} color="#ef4444" /> Cash Drawer & Discount Safeguards
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Max Cashier Discount without Manager PIN</label>
                    <select
                      value={roleSettings.manager.maxCashierDiscountNoPin}
                      onChange={e => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, maxCashierDiscountNoPin: Number(e.target.value) } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="0">0% (Strict: All discounts require Manager PIN)</option>
                      <option value="5">5% (Discretionary goodwill)</option>
                      <option value="10">10% (Standard staff allowance)</option>
                      <option value="15">15% (Senior Cashier only)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Drawer Variance Escalation Limit (₹)</label>
                    <input
                      type="number"
                      value={roleSettings.manager.varianceAlertThreshold}
                      onChange={e => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, varianceAlertThreshold: Number(e.target.value) } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Require Supervisor PIN for Item Voids after KOT Punch</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Prevents food theft by ensuring items already sent to kitchen cannot be deleted without audit trace.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, requireManagerVoidApproval: !roleSettings.manager.requireManagerVoidApproval } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.manager.requireManagerVoidApproval ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.manager.requireManagerVoidApproval ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Enforce Cash Drawer Blind Drop on Shift Close</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Cashier enters physical note counts blindly without seeing system expected total to prevent pocketing surplus.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, manager: { ...roleSettings.manager, enforceBlindDrop: !roleSettings.manager.enforceBlindDrop } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.manager.enforceBlindDrop ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.manager.enforceBlindDrop ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: KITCHEN_STAFF */}
          {settingsRoleTab === 'kitchen' && (
            <div style={{ display: 'grid', gap: '22px' }}>
              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ChefHat size={16} color="#ef4444" /> KDS SLA Progressive Alert Thresholds
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Amber Warning SLA (Minutes)</label>
                    <select
                      value={roleSettings.kitchen.kdsAmberSlaMin}
                      onChange={e => setRoleSettings({ ...roleSettings, kitchen: { ...roleSettings.kitchen, kdsAmberSlaMin: Number(e.target.value) } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="8">8 Minutes (Express / QSR)</option>
                      <option value="10">10 Minutes (Recommended)</option>
                      <option value="15">15 Minutes (Fine Dine Courses)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Red SLA Breach Threshold (Minutes)</label>
                    <select
                      value={roleSettings.kitchen.kdsRedSlaMin}
                      onChange={e => setRoleSettings({ ...roleSettings, kitchen: { ...roleSettings.kitchen, kdsRedSlaMin: Number(e.target.value) } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="15">15 Minutes (Express)</option>
                      <option value="20">20 Minutes (Standard Breach)</option>
                      <option value="25">25 Minutes (Slow Cook / Tandoor)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Audio Chime on New KOT</label>
                    <select
                      value={roleSettings.kitchen.kdsAudioChime}
                      onChange={e => setRoleSettings({ ...roleSettings, kitchen: { ...roleSettings.kitchen, kdsAudioChime: e.target.value as any } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="Bell Chime">Bell Chime (Clear high tone)</option>
                      <option value="Double Beep">Double Beep (Kitchen buzzer)</option>
                      <option value="Digital Siren">Digital Siren (Peak rush)</option>
                      <option value="Mute">Mute (Silent visual only)</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Sound Auditory Alarm on Red SLA Breach</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Triggers repeating sound when a table's food order exceeds the breach threshold to alert sous chef.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, kitchen: { ...roleSettings.kitchen, soundAlarmOnBreach: !roleSettings.kitchen.soundAlarmOnBreach } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.kitchen.soundAlarmOnBreach ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.kitchen.soundAlarmOnBreach ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Flame size={16} color="#ef4444" /> Station Split Routing & Food Safety Controls
                </h4>
                <div style={{ display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Auto-Split KOT by Kitchen Station (Curry, Tandoor, Chinese, Bar)</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Dispatches individual station items to their respective chef display screen while keeping unified order ID.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, kitchen: { ...roleSettings.kitchen, autoSplitKotByStation: !roleSettings.kitchen.autoSplitKotByStation } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.kitchen.autoSplitKotByStation ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.kitchen.autoSplitKotByStation ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Highlight Allergy & Dietary Cooking Notes in Bold Red</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Special dietary flags (Jain, Gluten-free, Nut allergy, No onion/garlic) appear highlighted with high-contrast badge.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, kitchen: { ...roleSettings.kitchen, dietaryBoldAlert: !roleSettings.kitchen.dietaryBoldAlert } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.kitchen.dietaryBoldAlert ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.kitchen.dietaryBoldAlert ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Auto-86'd (Sold Out) Dishes when Raw Stock hits Zero</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Links inventory decrement directly to menu stockout to prevent punching dishes that kitchen cannot cook.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, kitchen: { ...roleSettings.kitchen, autoStockoutOnZeroStock: !roleSettings.kitchen.autoStockoutOnZeroStock } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.kitchen.autoStockoutOnZeroStock ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.kitchen.autoStockoutOnZeroStock ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: CASHIER */}
          {settingsRoleTab === 'cashier' && (
            <div style={{ display: 'grid', gap: '22px' }}>
              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Printer size={16} color="#ef4444" /> Thermal Receipt Printer & ESC/POS Protocol
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Thermal Paper Roll Width</label>
                    <select
                      value={roleSettings.cashier.receiptPaperWidth}
                      onChange={e => setRoleSettings({ ...roleSettings, cashier: { ...roleSettings.cashier, receiptPaperWidth: e.target.value as any } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="80mm (Standard)">80mm (Standard 48-char ESC/POS)</option>
                      <option value="58mm (Compact)">58mm (Compact 32-char Mobile Printer)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Default Payment Tender Priority</label>
                    <select
                      value={roleSettings.cashier.defaultPaymentMode}
                      onChange={e => setRoleSettings({ ...roleSettings, cashier: { ...roleSettings.cashier, defaultPaymentMode: e.target.value as any } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="UPI Dynamic QR">UPI Dynamic QR (Fastest Settlement)</option>
                      <option value="Cash">Cash Currency Drawer</option>
                      <option value="Credit/Debit Card">Card EDC Terminal</option>
                      <option value="Split Tender">Split Tender (Multi-Guest)</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Hardware Auto-Cut on ESC/POS Receipt</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Dispatches partial guillotine knife trigger (GS V 66 0) to printer immediately after bill print.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, cashier: { ...roleSettings.cashier, thermalAutoCut: !roleSettings.cashier.thermalAutoCut } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.cashier.thermalAutoCut ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.cashier.thermalAutoCut ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Print Kitchen KOT Duplicate at Cashier Desk</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Spits physical audit slip at cashier desk whenever waiter punches KOT for immediate beverage/counter dispatch.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, cashier: { ...roleSettings.cashier, printKotDuplicate: !roleSettings.cashier.printKotDuplicate } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.cashier.printKotDuplicate ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.cashier.printKotDuplicate ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Print Dynamic UPI / BharatPe QR Code on Invoice</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Generates instantaneous NPCI BharatPe QR with exact payable rupee total for contactless customer scan-and-pay.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, cashier: { ...roleSettings.cashier, printOutletQr: !roleSettings.cashier.printOutletQr } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.cashier.printOutletQr ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.cashier.printOutletQr ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Shield size={16} color="#ef4444" /> Billing Audit & Reprint Security
                </h4>
                <div style={{ display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Require Supervisor PIN to Reprint Paid Bills</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Prevents unauthorized bill duplicates and cash pocketing by locking reprint behind manager passcode.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, cashier: { ...roleSettings.cashier, supervisorPinForReprint: !roleSettings.cashier.supervisorPinForReprint } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.cashier.supervisorPinForReprint ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.cashier.supervisorPinForReprint ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Allow Split-Bill Calculations on Cashier Terminal</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Enables equal-split and custom tender calculators for large dining parties.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, cashier: { ...roleSettings.cashier, allowSplitBillPostPunch: !roleSettings.cashier.allowSplitBillPostPunch } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.cashier.allowSplitBillPostPunch ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.cashier.allowSplitBillPostPunch ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 6: WAITER */}
          {settingsRoleTab === 'waiter' && (
            <div style={{ display: 'grid', gap: '22px' }}>
              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Smartphone size={16} color="#ef4444" /> Handheld POS Ergonomics & Order Punching
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Default Suggested Guest Covers</label>
                    <select
                      value={roleSettings.waiter.defaultCoverCount}
                      onChange={e => setRoleSettings({ ...roleSettings, waiter: { ...roleSettings.waiter, defaultCoverCount: Number(e.target.value) } })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                    >
                      <option value="1">1 Guest (Solo Dining)</option>
                      <option value="2">2 Guests (Couple / Standard)</option>
                      <option value="4">4 Guests (Family Dining)</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        Quick-Fire KOT Mode <span style={{ fontSize: '11px', padding: '2px 6px', background: '#dbeafe', color: '#1e40af', borderRadius: '4px', fontWeight: 700 }}>SPEED BOOST</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Skips secondary confirmation modal when captain taps "Fire KOT" for hyper-fast service during peak hours.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, waiter: { ...roleSettings.waiter, quickFireKot: !roleSettings.waiter.quickFireKot } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.waiter.quickFireKot ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.waiter.quickFireKot ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Auto-Hide 86'd (Sold-Out) Dishes from Handheld Menu</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Hides dishes marked sold out in kitchen instead of showing them greyed out to declutter mobile screen.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, waiter: { ...roleSettings.waiter, autoHideSoldOut86: !roleSettings.waiter.autoHideSoldOut86 } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.waiter.autoHideSoldOut86 ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.waiter.autoHideSoldOut86 ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>Haptic Tactile Feedback on Adding Dishes</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>Triggers subtle vibration pulse on mobile device when an item or modifier is tapped.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleSettings({ ...roleSettings, waiter: { ...roleSettings.waiter, hapticVibration: !roleSettings.waiter.hapticVibration } })}
                      style={{
                        width: '46px',
                        height: '26px',
                        borderRadius: '999px',
                        background: roleSettings.waiter.hapticVibration ? '#ef4444' : '#cbd5e1',
                        border: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: roleSettings.waiter.hapticVibration ? '23px' : '3px', transition: 'all 0.2s' }} />
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Edit size={16} color="#ef4444" /> Quick-Punched Cooking Notes & Dietary Badges
                </h4>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>One-Touch Dietary Badges (Comma-Separated)</label>
                  <input
                    value={roleSettings.waiter.quickCookingBadges}
                    onChange={e => setRoleSettings({ ...roleSettings, waiter: { ...roleSettings.waiter, quickCookingBadges: e.target.value } })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                  />
                  <small style={{ color: '#64748b', fontSize: '12px', marginTop: '6px', display: 'block' }}>
                    Rendered as one-touch pill shortcuts on waiter order screen for rapid kitchen instruction tagging.
                  </small>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Action Bar */}
          <div style={{ marginTop: '28px', paddingTop: '18px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <span style={{ fontSize: '12.5px', color: '#64748b' }}>
              Changes committed here propagate immediately to all live station terminals via local storage & event broker.
            </span>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => handleResetRoleSettings(settingsRoleTab)}
                className="action-button secondary-btn"
                style={{ padding: '10px 16px', fontSize: '13px' }}
              >
                Reset Tab
              </button>
              <button
                type="button"
                onClick={handleSaveSettings}
                className="primary-action"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 24px', fontSize: '14px', fontWeight: 700 }}
              >
                <Save size={16} /> Save {settingsRoleTab.toUpperCase()} Configuration
              </button>
            </div>
          </div>
        </article>
      )}
    </>
  );
}
