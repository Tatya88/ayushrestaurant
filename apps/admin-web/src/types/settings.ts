export interface RoleSettingsState {
  // PLATFORM_ADMIN (Platform SaaS Governance)
  platform: {
    platformName: string;
    supportEmail: string;
    supportPhone: string;
    autoBackup: boolean;
    backupFrequency: 'Daily 03:00 AM' | 'Every 6 Hours' | 'Real-time WAL';
    maintenanceMode: boolean;
    sessionTimeout: '15m' | '30m' | '60m' | 'Never';
    maxBranchesPerTenant: number;
    defaultCurrency: 'INR (₹)' | 'USD ($)' | 'EUR (€)' | 'AED (د.إ)';
    platformTimezone: string;
    apiRateLimit: number;
  };

  // ORGANIZATION_OWNER (HQ Legal, Tax & Financial Policy)
  owner: {
    restaurantName: string;
    legalEntity: string;
    gstin: string;
    fssaiLicense: string;
    gstTaxRegime: '5% Composite (No ITC)' | '18% Regular GST' | '0% Tax Exempt';
    compositeRate: number;
    serviceChargeRate: number;
    invoicePrefix: string;
    roundOffMode: 'Nearest ₹1' | 'Floor (Down)' | 'Ceiling (Up)' | 'Exact Decimals';
    mandatoryCustomerPhone: boolean;
    loyaltyAccrual: '1 pt per ₹100' | '2 pts per ₹100' | 'Disabled';
    registeredAddress: string;
    contactPhone: string;
    contactEmail: string;
  };

  // BRANCH_MANAGER (Floor & Shift Operations)
  manager: {
    tableSquatAlertMin: number;
    mandatoryGuestCovers: boolean;
    autoReleaseTableOnBill: boolean;
    maxCashierDiscountNoPin: number;
    requireManagerVoidApproval: boolean;
    enforceBlindDrop: boolean;
    varianceAlertThreshold: number;
    openingShiftTime: string;
    closingShiftTime: string;
    preventCloseWithActiveTables: boolean;
  };

  // KITCHEN_STAFF / Chef (Kitchen KDS & Routing)
  kitchen: {
    kdsAmberSlaMin: number;
    kdsRedSlaMin: number;
    kdsAudioChime: 'Bell Chime' | 'Double Beep' | 'Digital Siren' | 'Mute';
    autoSplitKotByStation: boolean;
    consolidateMultiKot: boolean;
    dietaryBoldAlert: boolean;
    autoStockoutOnZeroStock: boolean;
    soundAlarmOnBreach: boolean;
  };

  // CASHIER (Billing Station & Thermal ESC/POS)
  cashier: {
    receiptPaperWidth: '80mm (Standard)' | '58mm (Compact)';
    thermalAutoCut: boolean;
    printKotDuplicate: boolean;
    printOutletQr: boolean;
    defaultPaymentMode: 'UPI Dynamic QR' | 'Cash' | 'Credit/Debit Card' | 'Split Tender';
    supervisorPinForReprint: boolean;
    allowSplitBillPostPunch: boolean;
    promptTipScreen: boolean;
  };

  // WAITER / Captain (Handheld POS Ergonomics)
  waiter: {
    quickFireKot: boolean;
    defaultCoverCount: number;
    autoHideSoldOut86: boolean;
    hapticVibration: boolean;
    autoScrollCategory: boolean;
    quickCookingBadges: string;
    requireTableSelectionFirst: boolean;
  };
}

export const DEFAULT_ROLE_SETTINGS: RoleSettingsState = {
  platform: {
    platformName: 'EBIZ RestaurantOS',
    supportEmail: 'support@ebizpos.com',
    supportPhone: '+91 1800 200 4400',
    autoBackup: true,
    backupFrequency: 'Daily 03:00 AM',
    maintenanceMode: false,
    sessionTimeout: '30m',
    maxBranchesPerTenant: 25,
    defaultCurrency: 'INR (₹)',
    platformTimezone: 'Asia/Kolkata (IST +5:30)',
    apiRateLimit: 1200,
  },
  owner: {
    restaurantName: 'Sai Hotel Group',
    legalEntity: 'Sai Gourmet Enterprises Private Limited',
    gstin: '27ABCDE1234F1Z5',
    fssaiLicense: '11521034000123',
    gstTaxRegime: '5% Composite (No ITC)',
    compositeRate: 5,
    serviceChargeRate: 0,
    invoicePrefix: 'SAI-2026-',
    roundOffMode: 'Nearest ₹1',
    mandatoryCustomerPhone: true,
    loyaltyAccrual: '1 pt per ₹100',
    registeredAddress: 'Plot 42, Fergusson College Road, Shivajinagar, Pune, MH 411005',
    contactPhone: '+91 98221 00000',
    contactEmail: 'contact@saihotel.test',
  },
  manager: {
    tableSquatAlertMin: 60,
    mandatoryGuestCovers: true,
    autoReleaseTableOnBill: true,
    maxCashierDiscountNoPin: 5,
    requireManagerVoidApproval: true,
    enforceBlindDrop: true,
    varianceAlertThreshold: 100,
    openingShiftTime: '10:30',
    closingShiftTime: '23:30',
    preventCloseWithActiveTables: true,
  },
  kitchen: {
    kdsAmberSlaMin: 10,
    kdsRedSlaMin: 20,
    kdsAudioChime: 'Bell Chime',
    autoSplitKotByStation: true,
    consolidateMultiKot: true,
    dietaryBoldAlert: true,
    autoStockoutOnZeroStock: true,
    soundAlarmOnBreach: true,
  },
  cashier: {
    receiptPaperWidth: '80mm (Standard)',
    thermalAutoCut: true,
    printKotDuplicate: true,
    printOutletQr: true,
    defaultPaymentMode: 'UPI Dynamic QR',
    supervisorPinForReprint: true,
    allowSplitBillPostPunch: true,
    promptTipScreen: false,
  },
  waiter: {
    quickFireKot: false,
    defaultCoverCount: 2,
    autoHideSoldOut86: false,
    hapticVibration: true,
    autoScrollCategory: true,
    quickCookingBadges: 'Jain, Less Spicy, Extra Spicy, Kids Meal, No Onion/Garlic, Less Oil',
    requireTableSelectionFirst: true,
  },
};

const SETTINGS_STORAGE_KEY = 'ebiz_role_settings';

export function loadRoleSettings(): RoleSettingsState {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_ROLE_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      platform: { ...DEFAULT_ROLE_SETTINGS.platform, ...(parsed.platform || {}) },
      owner: { ...DEFAULT_ROLE_SETTINGS.owner, ...(parsed.owner || {}) },
      manager: { ...DEFAULT_ROLE_SETTINGS.manager, ...(parsed.manager || {}) },
      kitchen: { ...DEFAULT_ROLE_SETTINGS.kitchen, ...(parsed.kitchen || {}) },
      cashier: { ...DEFAULT_ROLE_SETTINGS.cashier, ...(parsed.cashier || {}) },
      waiter: { ...DEFAULT_ROLE_SETTINGS.waiter, ...(parsed.waiter || {}) },
    };
  } catch (err) {
    console.warn('Failed to parse role settings from localStorage:', err);
    return DEFAULT_ROLE_SETTINGS;
  }
}

export function saveRoleSettings(settings: RoleSettingsState): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to commit role settings to localStorage:', err);
  }
}
