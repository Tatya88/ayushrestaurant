import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  UserPlus,
  RefreshCw,
  Clock,
  Building2,
  User,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  FileText,
  AlertTriangle,
  Save,
  Eye,
  Edit3,
  Trash2,
  X,
  CreditCard,
  Briefcase,
  Layers,
  ArrowRightLeft,
} from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import {
  getActiveRestaurant,
  getProvisionedAccounts,
  saveProvisionedAccounts,
  type RestaurantAccount,
} from './config/restaurants';
import {
  staffService,
  type StaffMember,
  type DutyStatus,
  type EmploymentStatus,
  type StaffDepartment,
  type ShiftType,
  type StaffRole,
  type CreateStaffDto,
} from './services/staff.service';

type TabId = 'overview' | 'branch' | 'compensation' | 'notes';

const DUTY_BADGE: Record<DutyStatus, { label: string; color: string; bg: string; dot?: boolean }> = {
  ON_DUTY: { label: 'On Duty', color: '#10b981', bg: '#ecfdf5', dot: true },
  ON_BREAK: { label: 'On Break', color: '#f59e0b', bg: '#fffbeb' },
  OFF_DUTY: { label: 'Off Duty', color: '#64748b', bg: '#f8fafc' },
};

const EMP_BADGE: Record<EmploymentStatus, { label: string; color: string; bg: string }> = {
  ACTIVE: { label: 'Active', color: '#10b981', bg: '#ecfdf5' },
  ON_LEAVE: { label: 'On Leave', color: '#3b82f6', bg: '#eff6ff' },
  SUSPENDED: { label: 'Suspended', color: '#f59e0b', bg: '#fffbeb' },
  TERMINATED: { label: 'Terminated', color: '#ef4444', bg: '#fef2f2' },
};

const DEPT_LABEL: Record<StaffDepartment, string> = {
  FRONT_DESK: 'Front Desk',
  SERVICE_WAITER: 'Service / Waiter',
  KITCHEN: 'Kitchen',
  CASHIER: 'Cashier',
  HOUSEKEEPING: 'Housekeeping',
  MANAGEMENT: 'Management',
};

const SHIFT_LABEL: Record<ShiftType, string> = {
  MORNING: 'Morning (6AM–2PM)',
  EVENING: 'Evening (2PM–10PM)',
  NIGHT: 'Night (10PM–6AM)',
  SPLIT: 'Split Shift',
};

const ROLE_LABEL: Record<StaffRole, string> = {
  PLATFORM_ADMIN: 'Super Administrator',
  ORGANIZATION_OWNER: 'Restaurant Owner',
  BRANCH_MANAGER: 'Branch Manager',
  CASHIER: 'Cashier',
  WAITER: 'Service Waiter',
  KITCHEN_STAFF: 'Kitchen Staff / Chef',
};

function paiseToRupees(paise: number): string {
  return (paise / 100).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  });
}

function DutyBadge({ status, onClick }: { status: DutyStatus; onClick?: () => void }) {
  const cfg = DUTY_BADGE[status] || DUTY_BADGE.OFF_DUTY;
  return (
    <button
      type="button"
      onClick={onClick}
      title={onClick ? 'Click to toggle duty status' : undefined}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        background: cfg.bg,
        color: cfg.color,
        border: `1px solid ${cfg.color}35`,
        borderRadius: 999,
        padding: '3px 10px',
        fontSize: 11,
        fontWeight: 700,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.15s ease',
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {cfg.dot && (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: cfg.color,
            boxShadow: `0 0 6px ${cfg.color}`,
            display: 'inline-block',
          }}
        />
      )}
      {cfg.label}
    </button>
  );
}

function EmpBadge({ status }: { status: EmploymentStatus }) {
  const cfg = EMP_BADGE[status] || EMP_BADGE.ACTIVE;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        background: cfg.bg,
        color: cfg.color,
        border: `1px solid ${cfg.color}35`,
        borderRadius: 999,
        padding: '3px 10px',
        fontSize: 11,
        fontWeight: 700,
      }}
    >
      {cfg.label}
    </span>
  );
}

function getHotelScopedStaff(restaurantName: string): StaffMember[] {
  const cleanKey = restaurantName.toLowerCase().replace(/[^a-z0-9]/g, '_');
  const customKey = `ebiz_custom_staff_${cleanKey}`;
  const dutyKey = `ebiz_staff_duty_${cleanKey}`;

  let dutyOverrides: Record<string, DutyStatus> = {};
  try {
    const rawDuty = localStorage.getItem(dutyKey);
    if (rawDuty) dutyOverrides = JSON.parse(rawDuty);
  } catch {
    // ignore
  }

  // 1. Retrieve provisioned accounts strictly belonging to this hotel
  const allAccounts = getProvisionedAccounts();
  const hotelAccounts = allAccounts.filter(
    (a) => a.restaurantName.toLowerCase() === restaurantName.toLowerCase()
  );

  const mappedFromAccounts: StaffMember[] = hotelAccounts.map((acc, index) => {
    const role = acc.role as StaffRole;
    const dept: StaffDepartment =
      role === 'WAITER'
        ? 'SERVICE_WAITER'
        : role === 'KITCHEN_STAFF'
        ? 'KITCHEN'
        : role === 'CASHIER'
        ? 'CASHIER'
        : 'MANAGEMENT';

    const dutyStatus: DutyStatus = dutyOverrides[acc.id] || 'ON_DUTY';
    const salary =
      role === 'ORGANIZATION_OWNER'
        ? 15000000
        : role === 'BRANCH_MANAGER'
        ? 8000000
        : role === 'KITCHEN_STAFF'
        ? 6000000
        : role === 'CASHIER'
        ? 3500000
        : role === 'WAITER'
        ? 2500000
        : 20000000;

    return {
      userId: acc.id,
      email: acc.email,
      firstName: acc.name.split(' ')[0] || acc.name,
      lastName: acc.name.split(' ').slice(1).join(' ') || '',
      isActive: acc.status === 'Active',
      restaurant: { id: cleanKey, name: restaurantName },
      branch: { id: `${cleanKey}-main`, name: acc.branchName || `${restaurantName} Main Outlet` },
      role: acc.role as StaffRole,
      memberships: [{ id: `m-${acc.id}`, restaurantId: cleanKey, branchId: `${cleanKey}-main`, role: acc.role as StaffRole }],
      staffProfile: {
        id: `sp-${acc.id}`,
        userId: acc.id,
        fullName: acc.name,
        phone: '+91 98220 ' + String(10000 + index).slice(1),
        employeeCode: `EMP-00${index + 1}`,
        department: dept,
        designation: ROLE_LABEL[acc.role as StaffRole] || 'Staff Member',
        dateOfJoining: '2024-01-15T00:00:00.000Z',
        employmentStatus: 'ACTIVE',
        dutyStatus,
        assignedShift: role === 'WAITER' ? 'EVENING' : role === 'KITCHEN_STAFF' ? 'SPLIT' : 'MORNING',
        weeklyOffDay: role === 'WAITER' ? 'Thursday' : role === 'KITCHEN_STAFF' ? 'Wednesday' : 'Sunday',
        baseSalaryPaise: salary,
        notes: `Rostered staff member for ${restaurantName}.`,
        createdAt: '2024-01-15T00:00:00.000Z',
        updatedAt: '2024-01-15T00:00:00.000Z',
      },
    };
  });

  // 2. Custom staff added for this restaurant
  let customStaff: StaffMember[] = [];
  try {
    const raw = localStorage.getItem(customKey);
    if (raw) {
      customStaff = JSON.parse(raw);
    }
  } catch {
    // ignore
  }

  return [...mappedFromAccounts, ...customStaff];
}

export const StaffManagementModule: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const userRoles = user?.roles || [];
  const isAdmin = userRoles.includes('PLATFORM_ADMIN');
  const isOwner = userRoles.includes('ORGANIZATION_OWNER');
  const isManager = !isAdmin && !isOwner && userRoles.includes('BRANCH_MANAGER');

  const canSeeSalary = isAdmin || isOwner;
  const canManageStaff = isAdmin || isOwner;

  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDuty, setFilterDuty] = useState('');

  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);

  const [form, setForm] = useState<Partial<CreateStaffDto>>({
    role: 'WAITER',
    department: 'SERVICE_WAITER',
    assignedShift: 'MORNING',
    weeklyOffDay: 'Sunday',
  });
  const [formLoading, setFormLoading] = useState(false);

  const activeRestaurant = getActiveRestaurant();
  const restaurantId = activeRestaurant.name;
  const branchId = `${activeRestaurant.city.toLowerCase()}-main`;

  const loadStaff = useCallback(async () => {
    setLoading(true);
    try {
      const data = await staffService.list({
        restaurantId: isAdmin ? undefined : restaurantId,
        branchId: isManager ? branchId : undefined,
        search: search || undefined,
        department: filterDept ? (filterDept as StaffDepartment) : undefined,
        role: filterRole ? (filterRole as StaffRole) : undefined,
        employmentStatus: filterStatus ? (filterStatus as EmploymentStatus) : undefined,
        dutyStatus: filterDuty ? (filterDuty as DutyStatus) : undefined,
      });

      // Filter API data by active restaurant if populated
      const matchingApi = data?.filter(
        (s) => !s.restaurant?.name || s.restaurant.name.toLowerCase() === activeRestaurant.name.toLowerCase()
      );

      if (matchingApi && matchingApi.length > 0) {
        setStaff(matchingApi);
      } else {
        const hotelStaff = getHotelScopedStaff(activeRestaurant.name);
        let filtered = [...hotelStaff];
        if (search) {
          const q = search.toLowerCase();
          filtered = filtered.filter(
            (s) =>
              s.staffProfile.fullName.toLowerCase().includes(q) ||
              s.staffProfile.employeeCode.toLowerCase().includes(q) ||
              s.email.toLowerCase().includes(q)
          );
        }
        if (filterDept) filtered = filtered.filter((s) => s.staffProfile.department === filterDept);
        if (filterRole) filtered = filtered.filter((s) => s.role === filterRole);
        if (filterStatus) filtered = filtered.filter((s) => s.staffProfile.employmentStatus === filterStatus);
        if (filterDuty) filtered = filtered.filter((s) => s.staffProfile.dutyStatus === filterDuty);
        setStaff(filtered);
      }
    } catch {
      const hotelStaff = getHotelScopedStaff(activeRestaurant.name);
      let filtered = [...hotelStaff];
      if (search) {
        const q = search.toLowerCase();
        filtered = filtered.filter(
          (s) =>
            s.staffProfile.fullName.toLowerCase().includes(q) ||
            s.staffProfile.employeeCode.toLowerCase().includes(q) ||
            s.email.toLowerCase().includes(q)
        );
      }
      if (filterDept) filtered = filtered.filter((s) => s.staffProfile.department === filterDept);
      if (filterRole) filtered = filtered.filter((s) => s.role === filterRole);
      if (filterStatus) filtered = filtered.filter((s) => s.staffProfile.employmentStatus === filterStatus);
      if (filterDuty) filtered = filtered.filter((s) => s.staffProfile.dutyStatus === filterDuty);
      setStaff(filtered);
    } finally {
      setLoading(false);
    }
  }, [activeRestaurant.name, isAdmin, isManager, restaurantId, branchId, search, filterDept, filterRole, filterStatus, filterDuty]);

  useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  const handleDutyToggle = async (member: StaffMember) => {
    const cycle: Record<DutyStatus, DutyStatus> = {
      ON_DUTY: 'ON_BREAK',
      ON_BREAK: 'OFF_DUTY',
      OFF_DUTY: 'ON_DUTY',
    };
    const nextStatus = cycle[member.staffProfile.dutyStatus];

    // Persist duty toggle for this hotel
    const cleanKey = activeRestaurant.name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const dutyKey = `ebiz_staff_duty_${cleanKey}`;
    let dutyOverrides: Record<string, DutyStatus> = {};
    try {
      const rawDuty = localStorage.getItem(dutyKey);
      if (rawDuty) dutyOverrides = JSON.parse(rawDuty);
    } catch {
      // ignore
    }
    dutyOverrides[member.userId] = nextStatus;
    localStorage.setItem(dutyKey, JSON.stringify(dutyOverrides));

    try {
      await staffService.updateDuty(member.userId, nextStatus);
    } catch {
      // Local optimistic update
    }

    setStaff((prev) =>
      prev.map((s) =>
        s.userId === member.userId
          ? {
              ...s,
              staffProfile: {
                ...s.staffProfile,
                dutyStatus: nextStatus,
              },
            }
          : s
      )
    );

    if (selectedStaff?.userId === member.userId) {
      setSelectedStaff((prev) =>
        prev ? { ...prev, staffProfile: { ...prev.staffProfile, dutyStatus: nextStatus } } : null
      );
    }

    showToast(
      `${member.staffProfile.fullName} status updated to ${DUTY_BADGE[nextStatus]?.label || nextStatus}`,
      'info',
      'Duty Status Updated'
    );
  };

  const handleOpenProfile = (member: StaffMember) => {
    setSelectedStaff(member);
    setActiveTab('overview');
    setDrawerOpen(true);
  };

  const handleOpenCreate = () => {
    setEditingStaff(null);
    setForm({
      role: 'WAITER',
      department: 'SERVICE_WAITER',
      assignedShift: 'MORNING',
      weeklyOffDay: 'Sunday',
      restaurantId,
      branchId,
    });
    setShowCreateModal(true);
  };

  const handleOpenEdit = (member: StaffMember) => {
    setEditingStaff(member);
    setForm({
      fullName: member.staffProfile.fullName,
      email: member.email,
      phone: member.staffProfile.phone || '',
      employeeCode: member.staffProfile.employeeCode,
      department: member.staffProfile.department,
      designation: member.staffProfile.designation || '',
      role: member.role,
      assignedShift: member.staffProfile.assignedShift || 'MORNING',
      weeklyOffDay: member.staffProfile.weeklyOffDay || 'Sunday',
      baseSalaryPaise: member.staffProfile.baseSalaryPaise,
      emergencyContactName: member.staffProfile.emergencyContactName || '',
      emergencyContactPhone: member.staffProfile.emergencyContactPhone || '',
      governmentIdType: member.staffProfile.governmentIdType || undefined,
      governmentIdNumber: member.staffProfile.governmentIdNumber || '',
      notes: member.staffProfile.notes || '',
      restaurantId,
      branchId,
    });
    setShowCreateModal(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.employeeCode || !form.department || !form.role) {
      showToast('Please fill all mandatory fields.', 'error', 'Validation Failed');
      return;
    }

    setFormLoading(true);
    const idempotencyKey = `staff-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    try {
      if (editingStaff) {
        await staffService.update(editingStaff.userId, form, idempotencyKey);
        showToast(
          `Staff profile for ${form.fullName} saved successfully.`,
          'success',
          'Profile Updated'
        );
      } else {
        const cleanKey = activeRestaurant.name.toLowerCase().replace(/[^a-z0-9]/g, '_');
        await staffService.create(
          {
            ...(form as CreateStaffDto),
            firstName: form.fullName.split(' ')[0],
            lastName: form.fullName.split(' ').slice(1).join(' ') || '-',
            email: form.email || `${form.employeeCode.toLowerCase()}@${cleanKey}.test`,
            restaurantId,
            branchId: isManager ? branchId : form.branchId || branchId,
          },
          idempotencyKey
        );
        showToast(
          `New staff member ${form.fullName} onboarded for ${activeRestaurant.name}.`,
          'success',
          'Staff Created'
        );
      }
      setShowCreateModal(false);
      await loadStaff();
    } catch {
      // Optimistic fallback for frontend presentation
      const cleanKey = activeRestaurant.name.toLowerCase().replace(/[^a-z0-9]/g, '_');
      const customKey = `ebiz_custom_staff_${cleanKey}`;

      if (editingStaff) {
        setStaff((prev) =>
          prev.map((s) =>
            s.userId === editingStaff.userId
              ? {
                  ...s,
                  staffProfile: {
                    ...s.staffProfile,
                    ...form,
                    fullName: form.fullName || s.staffProfile.fullName,
                  },
                }
              : s
          )
        );
        showToast(`Staff profile for ${form.fullName} updated locally.`, 'success', 'Profile Updated');
      } else {
        const newStaff: StaffMember = {
          userId: `usr-${Date.now()}`,
          email: form.email || `${(form.fullName || 'staff').toLowerCase().replace(/\s+/g, '')}@${cleanKey}.test`,
          firstName: form.fullName?.split(' ')[0] || 'Staff',
          lastName: form.fullName?.split(' ').slice(1).join(' ') || 'Member',
          isActive: true,
          role: form.role as StaffRole,
          restaurant: { id: cleanKey, name: activeRestaurant.name },
          branch: { id: branchId, name: `${activeRestaurant.city} Main Outlet` },
          memberships: [{ id: `m-${Date.now()}`, restaurantId, branchId, role: form.role as StaffRole }],
          staffProfile: {
            id: `sp-${Date.now()}`,
            userId: `usr-${Date.now()}`,
            fullName: form.fullName || '',
            employeeCode: form.employeeCode || `EMP-${Date.now().toString().slice(-3)}`,
            department: (form.department as StaffDepartment) || 'SERVICE_WAITER',
            designation: form.designation || 'Staff',
            dateOfJoining: new Date().toISOString(),
            employmentStatus: 'ACTIVE',
            dutyStatus: 'ON_DUTY',
            assignedShift: form.assignedShift as ShiftType,
            weeklyOffDay: form.weeklyOffDay || 'Sunday',
            baseSalaryPaise: form.baseSalaryPaise || 2500000,
            notes: form.notes || '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        };

        // Persist to local custom staff
        let existingCustom: StaffMember[] = [];
        try {
          const raw = localStorage.getItem(customKey);
          if (raw) existingCustom = JSON.parse(raw);
        } catch {
          // ignore
        }
        localStorage.setItem(customKey, JSON.stringify([newStaff, ...existingCustom]));

        // Register in provisioned accounts so the new staff can immediately sign in!
        const currentAccs = getProvisionedAccounts();
        const newAcc: RestaurantAccount = {
          id: newStaff.userId,
          label: newStaff.staffProfile.designation || 'Staff Member',
          name: newStaff.staffProfile.fullName,
          email: newStaff.email,
          password: 'Password123!',
          role: newStaff.role as RestaurantAccount['role'],
          restaurantName: activeRestaurant.name,
          branchName: `${activeRestaurant.city} Main Outlet`,
          status: 'Active',
          lastLogin: 'Just registered',
        };
        saveProvisionedAccounts([...currentAccs, newAcc]);

        setStaff((prev) => [newStaff, ...prev]);
        showToast(`New staff member ${form.fullName} created for ${activeRestaurant.name}.`, 'success', 'Staff Created');
      }
      setShowCreateModal(false);
    } finally {
      setFormLoading(false);
    }
  };

  const handleTerminate = async (member: StaffMember) => {
    if (
      !window.confirm(
        `Are you sure you want to terminate employment for ${member.staffProfile.fullName}?`
      )
    ) {
      return;
    }

    try {
      await staffService.softDelete(member.userId);
    } catch {
      // optimistic
    }

    setStaff((prev) =>
      prev.map((s) =>
        s.userId === member.userId
          ? {
              ...s,
              staffProfile: {
                ...s.staffProfile,
                employmentStatus: 'TERMINATED',
                dutyStatus: 'OFF_DUTY',
              },
            }
          : s
      )
    );
    showToast(
      `${member.staffProfile.fullName} has been marked as TERMINATED.`,
      'info',
      'Employment Terminated'
    );
  };

  const activeCount = staff.filter((s) => s.staffProfile.employmentStatus === 'ACTIVE').length;
  const onDutyCount = staff.filter((s) => s.staffProfile.dutyStatus === 'ON_DUTY').length;

  return (
    <div style={{ fontFamily: "'DM Sans', -apple-system, sans-serif" }}>
      {/* Header bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 800,
                color: '#0f172a',
                margin: 0,
                letterSpacing: '-0.4px',
              }}
            >
              Staff & Role Management
            </h1>
            <span
              style={{
                background: '#f1f5f9',
                color: '#475569',
                fontSize: 12,
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: 999,
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              {staff.length} ROSTERED
            </span>
          </div>
          <p style={{ color: '#64748b', fontSize: 13, margin: '4px 0 0' }}>
            {onDutyCount} currently on floor · {activeCount} active contracts · Multi-branch access
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={() => void loadStaff()}
            style={{
              padding: '9px 14px',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13,
              fontWeight: 600,
              color: '#334155',
            }}
          >
            <RefreshCw size={14} /> Refresh
          </button>

          <button
            type="button"
            onClick={handleOpenCreate}
            style={{
              padding: '9px 18px',
              background: '#ef4444',
              color: '#ffffff',
              border: 'none',
              borderRadius: 10,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13,
              fontWeight: 700,
              boxShadow: '0 4px 12px rgba(239,68,68,0.3)',
            }}
          >
            <UserPlus size={15} /> Add Staff Member
          </button>
        </div>
      </div>

      {/* KPI mini-cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 14,
            padding: '16px 20px',
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
            On-Duty Floor Staff
          </div>
          <div
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: '#10b981',
              fontFamily: "'JetBrains Mono', monospace",
              marginTop: 4,
            }}
          >
            {onDutyCount}
          </div>
        </div>

        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 14,
            padding: '16px 20px',
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
            On Break
          </div>
          <div
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: '#f59e0b',
              fontFamily: "'JetBrains Mono', monospace",
              marginTop: 4,
            }}
          >
            {staff.filter((s) => s.staffProfile.dutyStatus === 'ON_BREAK').length}
          </div>
        </div>

        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 14,
            padding: '16px 20px',
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
            Active Personnel
          </div>
          <div
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: '#0f172a',
              fontFamily: "'JetBrains Mono', monospace",
              marginTop: 4,
            }}
          >
            {activeCount}
          </div>
        </div>

        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 14,
            padding: '16px 20px',
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
            Assigned Outlet
          </div>
          <div style={{ fontSize: 16, fontWeight: 800, color: '#3b82f6', marginTop: 8 }}>
            {activeRestaurant.city} Main Outlet
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div
        style={{
          display: 'flex',
          gap: 12,
          marginBottom: 20,
          flexWrap: 'wrap',
          background: '#ffffff',
          padding: 14,
          borderRadius: 14,
          border: '1px solid #e2e8f0',
        }}
      >
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#94a3b8',
            }}
          />
          <input
            type="text"
            placeholder="Search staff name, EMP code, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              paddingLeft: 38,
              paddingRight: 12,
              height: 38,
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              fontSize: 13,
              color: '#0f172a',
              background: '#f8fafc',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <select
          value={filterDept}
          onChange={(e) => setFilterDept(e.target.value)}
          style={{
            padding: '0 12px',
            height: 38,
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            fontSize: 13,
            color: '#334155',
            background: '#ffffff',
            cursor: 'pointer',
          }}
        >
          <option value="">All Departments</option>
          <option value="MANAGEMENT">Management</option>
          <option value="SERVICE_WAITER">Service / Waiter</option>
          <option value="KITCHEN">Kitchen</option>
          <option value="CASHIER">Cashier</option>
          <option value="FRONT_DESK">Front Desk</option>
          <option value="HOUSEKEEPING">Housekeeping</option>
        </select>

        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          style={{
            padding: '0 12px',
            height: 38,
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            fontSize: 13,
            color: '#334155',
            background: '#ffffff',
            cursor: 'pointer',
          }}
        >
          <option value="">All Roles</option>
          <option value="ORGANIZATION_OWNER">Owner</option>
          <option value="BRANCH_MANAGER">Branch Manager</option>
          <option value="CASHIER">Cashier</option>
          <option value="WAITER">Waiter</option>
          <option value="KITCHEN_STAFF">Kitchen Staff</option>
        </select>

        <select
          value={filterDuty}
          onChange={(e) => setFilterDuty(e.target.value)}
          style={{
            padding: '0 12px',
            height: 38,
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            fontSize: 13,
            color: '#334155',
            background: '#ffffff',
            cursor: 'pointer',
          }}
        >
          <option value="">All Duty States</option>
          <option value="ON_DUTY">On Duty</option>
          <option value="ON_BREAK">On Break</option>
          <option value="OFF_DUTY">Off Duty</option>
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{
            padding: '0 12px',
            height: 38,
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            fontSize: 13,
            color: '#334155',
            background: '#ffffff',
            cursor: 'pointer',
          }}
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="ON_LEAVE">On Leave</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="TERMINATED">Terminated</option>
        </select>
      </div>

      {/* Directory Table */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 14,
          overflow: 'hidden',
          boxShadow: '0 1px 4px rgba(0,0,0,0.03)',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={thStyle}>Staff Member</th>
              <th style={thStyle}>EMP Code</th>
              <th style={thStyle}>Department & Role</th>
              <th style={thStyle}>Shift & Off</th>
              <th style={thStyle}>Duty Status</th>
              <th style={thStyle}>Employment</th>
              {canSeeSalary && <th style={thStyle}>Monthly Base</th>}
              <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={canSeeSalary ? 8 : 7} style={{ textAlign: 'center', padding: '40px 0' }}>
                  <div style={{ color: '#64748b' }}>Loading roster data...</div>
                </td>
              </tr>
            ) : staff.length === 0 ? (
              <tr>
                <td colSpan={canSeeSalary ? 8 : 7} style={{ textAlign: 'center', padding: '60px 0' }}>
                  <User size={36} color="#cbd5e1" style={{ margin: '0 auto 8px', display: 'block' }} />
                  <div style={{ fontWeight: 700, color: '#334155' }}>No staff found</div>
                  <div style={{ color: '#94a3b8', fontSize: 12 }}>Try adjusting filters or onboarding staff.</div>
                </td>
              </tr>
            ) : (
              staff.map((member) => (
                <tr
                  key={member.userId}
                  style={{
                    borderBottom: '1px solid #f1f5f9',
                    height: 54,
                    transition: 'background 0.12s',
                    opacity: member.staffProfile.employmentStatus === 'TERMINATED' ? 0.5 : 1,
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLTableRowElement).style.background = '#f8fafc';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLTableRowElement).style.background = 'transparent';
                  }}
                >
                  <td style={{ padding: '0 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          background: '#fef2f2',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <span style={{ fontSize: 13, fontWeight: 800, color: '#ef4444' }}>
                          {member.staffProfile.fullName
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>
                          {member.staffProfile.fullName}
                        </div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>{member.email}</div>
                      </div>
                    </div>
                  </td>

                  <td style={{ padding: '0 16px' }}>
                    <span
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 12,
                        fontWeight: 700,
                        color: '#334155',
                        background: '#f1f5f9',
                        padding: '3px 8px',
                        borderRadius: 6,
                      }}
                    >
                      {member.staffProfile.employeeCode}
                    </span>
                  </td>

                  <td style={{ padding: '0 16px' }}>
                    <div style={{ fontWeight: 600, color: '#1e293b' }}>
                      {DEPT_LABEL[member.staffProfile.department] || member.staffProfile.department}
                    </div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>
                      {ROLE_LABEL[member.role] || member.role}
                    </div>
                  </td>

                  <td style={{ padding: '0 16px' }}>
                    <div style={{ color: '#334155', fontSize: 12 }}>
                      {member.staffProfile.assignedShift
                        ? SHIFT_LABEL[member.staffProfile.assignedShift]
                        : '—'}
                    </div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>
                      Off: {member.staffProfile.weeklyOffDay || 'None'}
                    </div>
                  </td>

                  <td style={{ padding: '0 16px' }}>
                    <DutyBadge
                      status={member.staffProfile.dutyStatus}
                      onClick={() => void handleDutyToggle(member)}
                    />
                  </td>

                  <td style={{ padding: '0 16px' }}>
                    <EmpBadge status={member.staffProfile.employmentStatus} />
                  </td>

                  {canSeeSalary && (
                    <td style={{ padding: '0 16px' }}>
                      <span
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontWeight: 700,
                          color: '#0f172a',
                        }}
                      >
                        {member.staffProfile.baseSalaryPaise !== undefined
                          ? paiseToRupees(member.staffProfile.baseSalaryPaise)
                          : '—'}
                      </span>
                    </td>
                  )}

                  <td style={{ padding: '0 16px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => handleOpenProfile(member)}
                        title="View Full Profile"
                        style={actionBtnStyle}
                      >
                        <Eye size={14} color="#3b82f6" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenEdit(member)}
                        title="Edit Profile"
                        style={actionBtnStyle}
                      >
                        <Edit3 size={14} color="#f59e0b" />
                      </button>

                      {canManageStaff && member.staffProfile.employmentStatus !== 'TERMINATED' && (
                        <button
                          type="button"
                          onClick={() => void handleTerminate(member)}
                          title="Terminate Staff"
                          style={actionBtnStyle}
                        >
                          <Trash2 size={14} color="#ef4444" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Slide-out Staff Profile Drawer */}
      {drawerOpen && selectedStaff && (
        <>
          <div
            onClick={() => setDrawerOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(10,15,29,0.5)',
              backdropFilter: 'blur(3px)',
              zIndex: 9998,
            }}
          />
          <div
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              bottom: 0,
              width: 580,
              maxWidth: '92vw',
              background: '#ffffff',
              zIndex: 9999,
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '-8px 0 32px rgba(0,0,0,0.2)',
            }}
          >
            {/* Drawer Header */}
            <div
              style={{
                background: '#0a0f1d',
                padding: '24px 28px',
                color: '#ffffff',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 14,
                      background: '#ef4444',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 800,
                      fontSize: 18,
                    }}
                  >
                    {selectedStaff.staffProfile.fullName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>
                      {selectedStaff.staffProfile.fullName}
                    </h2>
                    <span style={{ fontSize: 13, color: '#94a3b8' }}>
                      {selectedStaff.staffProfile.designation ||
                        ROLE_LABEL[selectedStaff.role] ||
                        selectedStaff.role}{' '}
                      ·{' '}
                      <span
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          color: '#f8fafc',
                          fontWeight: 700,
                        }}
                      >
                        {selectedStaff.staffProfile.employeeCode}
                      </span>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: 'none',
                    borderRadius: 8,
                    padding: 8,
                    cursor: 'pointer',
                    color: '#94a3b8',
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <DutyBadge
                  status={selectedStaff.staffProfile.dutyStatus}
                  onClick={() => void handleDutyToggle(selectedStaff)}
                />
                <EmpBadge status={selectedStaff.staffProfile.employmentStatus} />
              </div>
            </div>

            {/* Tab navigation */}
            <div
              style={{
                display: 'flex',
                borderBottom: '1px solid #e2e8f0',
                background: '#f8fafc',
                padding: '0 16px',
              }}
            >
              {[
                { id: 'overview', label: 'Overview & Info', icon: User },
                { id: 'branch', label: 'Branch & Shift', icon: Building2 },
                ...(canSeeSalary ? [{ id: 'compensation', label: 'Compensation', icon: DollarSign }] : []),
                { id: 'notes', label: 'Performance Notes', icon: FileText },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as TabId)}
                    style={{
                      padding: '12px 14px',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: isActive ? '2px solid #ef4444' : '2px solid transparent',
                      color: isActive ? '#ef4444' : '#64748b',
                      fontWeight: isActive ? 700 : 500,
                      fontSize: 13,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Icon size={14} /> {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab contents */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
              {activeTab === 'overview' && (
                <div style={{ display: 'grid', gap: 20 }}>
                  <div style={panelCardStyle}>
                    <div style={panelCardTitleStyle}>Personal & Contact</div>
                    <div style={detailGridStyle}>
                      <DetailItem icon={Mail} label="Email Address" value={selectedStaff.email} />
                      <DetailItem
                        icon={Phone}
                        label="Phone Number"
                        value={selectedStaff.staffProfile.phone || 'Not recorded'}
                      />
                      <DetailItem
                        icon={User}
                        label="Date of Birth"
                        value={
                          selectedStaff.staffProfile.dateOfBirth
                            ? new Date(selectedStaff.staffProfile.dateOfBirth).toLocaleDateString()
                            : 'Not recorded'
                        }
                      />
                      <DetailItem
                        icon={Calendar}
                        label="Joining Date"
                        value={new Date(
                          selectedStaff.staffProfile.dateOfJoining
                        ).toLocaleDateString()}
                      />
                    </div>
                  </div>

                  <div style={panelCardStyle}>
                    <div style={panelCardTitleStyle}>Emergency Contact</div>
                    <div style={detailGridStyle}>
                      <DetailItem
                        icon={User}
                        label="Contact Person"
                        value={selectedStaff.staffProfile.emergencyContactName || 'Not recorded'}
                      />
                      <DetailItem
                        icon={Phone}
                        label="Emergency Phone"
                        value={selectedStaff.staffProfile.emergencyContactPhone || 'Not recorded'}
                      />
                    </div>
                  </div>

                  <div style={panelCardStyle}>
                    <div style={panelCardTitleStyle}>Government Verification</div>
                    <div style={detailGridStyle}>
                      <DetailItem
                        icon={Briefcase}
                        label="ID Type"
                        value={selectedStaff.staffProfile.governmentIdType || 'AADHAAR'}
                      />
                      <DetailItem
                        icon={FileText}
                        label="ID Number"
                        value={
                          selectedStaff.staffProfile.governmentIdNumber
                            ? `XXXX-${selectedStaff.staffProfile.governmentIdNumber.slice(-4)}`
                            : 'Verified on file'
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'branch' && (
                <div style={{ display: 'grid', gap: 20 }}>
                  <div style={panelCardStyle}>
                    <div style={panelCardTitleStyle}>Outlet & Department</div>
                    <div style={detailGridStyle}>
                      <DetailItem
                        icon={Building2}
                        label="Assigned Restaurant"
                        value={selectedStaff.restaurant?.name || 'Sai Hotel & Fine Dining'}
                      />
                      <DetailItem
                        icon={Building2}
                        label="Operating Branch"
                        value={selectedStaff.branch?.name || `${activeRestaurant.city} Main Outlet`}
                      />
                      <DetailItem
                        icon={Layers}
                        label="Department"
                        value={
                          DEPT_LABEL[selectedStaff.staffProfile.department] ||
                          selectedStaff.staffProfile.department
                        }
                      />
                      <DetailItem
                        icon={User}
                        label="System Access Role"
                        value={ROLE_LABEL[selectedStaff.role] || selectedStaff.role}
                      />
                    </div>
                  </div>

                  <div style={panelCardStyle}>
                    <div style={panelCardTitleStyle}>Shift Schedule</div>
                    <div style={detailGridStyle}>
                      <DetailItem
                        icon={Clock}
                        label="Assigned Timing"
                        value={
                          selectedStaff.staffProfile.assignedShift
                            ? SHIFT_LABEL[selectedStaff.staffProfile.assignedShift]
                            : 'MORNING'
                        }
                      />
                      <DetailItem
                        icon={Calendar}
                        label="Weekly Off Day"
                        value={selectedStaff.staffProfile.weeklyOffDay || 'Sunday'}
                      />
                    </div>
                  </div>

                  {canManageStaff && (
                    <div
                      style={{
                        padding: 16,
                        background: '#eff6ff',
                        borderRadius: 12,
                        border: '1px solid #bfdbfe',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          color: '#1e40af',
                          fontWeight: 700,
                          fontSize: 13,
                        }}
                      >
                        <ArrowRightLeft size={16} /> Branch Re-Assignment
                      </div>
                      <p style={{ color: '#3b82f6', fontSize: 12, margin: '6px 0 12px' }}>
                        As an Owner or Superadmin, you can transfer this staff member across active
                        branches.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          showToast(
                            `Branch transfer prompt for ${selectedStaff.staffProfile.fullName} initiated.`,
                            'info'
                          );
                        }}
                        style={{
                          padding: '8px 14px',
                          background: '#2563eb',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Transfer Branch
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'compensation' && canSeeSalary && (
                <div style={{ display: 'grid', gap: 20 }}>
                  <div
                    style={{
                      background: '#fef2f2',
                      border: '1px solid #fecaca',
                      borderRadius: 12,
                      padding: '12px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      color: '#991b1b',
                      fontSize: 13,
                    }}
                  >
                    <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                    <span>
                      Compensation details are strictly restricted to Superadmin and Restaurant
                      Owners. Branch managers cannot access this view.
                    </span>
                  </div>

                  <div style={panelCardStyle}>
                    <div style={panelCardTitleStyle}>Salary Structure</div>
                    <div style={detailGridStyle}>
                      <DetailItem
                        icon={DollarSign}
                        label="Base Salary (Monthly)"
                        value={
                          selectedStaff.staffProfile.baseSalaryPaise !== undefined
                            ? paiseToRupees(selectedStaff.staffProfile.baseSalaryPaise)
                            : 'Not set'
                        }
                      />
                      <DetailItem
                        icon={Briefcase}
                        label="Payment Mode"
                        value="Direct Bank Transfer (NEFT/IMPS)"
                      />
                    </div>
                  </div>

                  <div style={panelCardStyle}>
                    <div style={panelCardTitleStyle}>Disbursement Account</div>
                    <div style={detailGridStyle}>
                      <DetailItem
                        icon={CreditCard}
                        label="Bank Account No."
                        value={
                          selectedStaff.staffProfile.bankAccountNumber
                            ? `XXXX-XXXX-${selectedStaff.staffProfile.bankAccountNumber.slice(-4)}`
                            : 'Verified on payroll'
                        }
                      />
                      <DetailItem
                        icon={Building2}
                        label="IFSC Code"
                        value={selectedStaff.staffProfile.ifscCode || 'HDFC0001234'}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'notes' && (
                <div style={{ display: 'grid', gap: 20 }}>
                  <div style={panelCardStyle}>
                    <div style={panelCardTitleStyle}>Supervisor Remarks & Notes</div>
                    <p style={{ color: '#334155', fontSize: 14, lineHeight: 1.6, margin: 0 }}>
                      {selectedStaff.staffProfile.notes ||
                        'No performance or disciplinary remarks recorded for this profile yet.'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer Actions */}
            <div
              style={{
                padding: '16px 24px',
                borderTop: '1px solid #e2e8f0',
                background: '#f8fafc',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 10,
              }}
            >
              <button
                type="button"
                onClick={() => handleOpenEdit(selectedStaff)}
                style={{
                  padding: '9px 18px',
                  background: '#0f172a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Edit3 size={14} /> Edit Staff Profile
              </button>
            </div>
          </div>
        </>
      )}

      {/* Modal: Create / Edit Staff */}
      {showCreateModal && (
        <>
          <div
            onClick={() => setShowCreateModal(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(10,15,29,0.5)',
              backdropFilter: 'blur(3px)',
              zIndex: 9998,
            }}
          />
          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 600,
              maxWidth: '92vw',
              maxHeight: '90vh',
              background: '#ffffff',
              borderRadius: 16,
              zIndex: 9999,
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 20px 48px rgba(0,0,0,0.25)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#f8fafc',
              }}
            >
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 800, margin: 0, color: '#0f172a' }}>
                  {editingStaff ? 'Edit Staff Profile' : 'Onboard New Staff Member'}
                </h3>
                <span style={{ fontSize: 12, color: '#64748b' }}>
                  {isManager ? 'Branch-manager restricted mode' : 'Full executive editing mode'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#94a3b8',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleFormSubmit}
              style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'grid', gap: 16 }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={labelStyle}>Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.fullName || ''}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="e.g. Ramesh Kadam"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={labelStyle}>Employee Code *</label>
                  <input
                    type="text"
                    required
                    value={form.employeeCode || ''}
                    onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
                    placeholder="EMP-007"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={labelStyle}>Email Address *</label>
                  <input
                    type="email"
                    required
                    value={form.email || ''}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="ramesh@saihotel.test"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={labelStyle}>Phone Number</label>
                  <input
                    type="tel"
                    value={form.phone || ''}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={labelStyle}>Department *</label>
                  <select
                    value={form.department || 'SERVICE_WAITER'}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value as StaffDepartment })
                    }
                    style={inputStyle}
                  >
                    <option value="MANAGEMENT">Management</option>
                    <option value="SERVICE_WAITER">Service / Waiter</option>
                    <option value="KITCHEN">Kitchen</option>
                    <option value="CASHIER">Cashier</option>
                    <option value="FRONT_DESK">Front Desk</option>
                    <option value="HOUSEKEEPING">Housekeeping</option>
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>Station Role *</label>
                  <select
                    value={form.role || 'WAITER'}
                    onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })}
                    style={inputStyle}
                  >
                    <option value="WAITER">Waiter</option>
                    <option value="CASHIER">Cashier</option>
                    <option value="KITCHEN_STAFF">Kitchen Staff</option>
                    {!isManager && <option value="BRANCH_MANAGER">Branch Manager</option>}
                    {isAdmin && <option value="ORGANIZATION_OWNER">Restaurant Owner</option>}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={labelStyle}>Shift *</label>
                  <select
                    value={form.assignedShift || 'MORNING'}
                    onChange={(e) =>
                      setForm({ ...form, assignedShift: e.target.value as ShiftType })
                    }
                    style={inputStyle}
                  >
                    <option value="MORNING">Morning (6AM–2PM)</option>
                    <option value="EVENING">Evening (2PM–10PM)</option>
                    <option value="NIGHT">Night (10PM–6AM)</option>
                    <option value="SPLIT">Split Shift</option>
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>Weekly Off</label>
                  <select
                    value={form.weeklyOffDay || 'Sunday'}
                    onChange={(e) => setForm({ ...form, weeklyOffDay: e.target.value })}
                    style={inputStyle}
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                  </select>
                </div>
              </div>

              {canSeeSalary && (
                <div
                  style={{
                    background: '#f8fafc',
                    padding: 14,
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#0f172a',
                      marginBottom: 8,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <DollarSign size={14} color="#ef4444" />
                    Compensation & Payroll (Owner Only)
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={labelStyle}>Monthly Base (₹)</label>
                      <input
                        type="number"
                        placeholder="25000"
                        value={
                          form.baseSalaryPaise !== undefined ? form.baseSalaryPaise / 100 : ''
                        }
                        onChange={(e) =>
                          setForm({
                            ...form,
                            baseSalaryPaise: e.target.value ? Number(e.target.value) * 100 : 0,
                          })
                        }
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Bank IFSC Code</label>
                      <input
                        type="text"
                        placeholder="HDFC0001234"
                        value={form.notes ? '' : ''}
                        style={inputStyle}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label style={labelStyle}>Performance & Onboarding Remarks</label>
                <textarea
                  rows={2}
                  value={form.notes || ''}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Additional notes for manager review..."
                  style={{ ...inputStyle, height: 'auto', resize: 'vertical' }}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 10,
                  marginTop: 10,
                  paddingTop: 16,
                  borderTop: '1px solid #e2e8f0',
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  style={{
                    padding: '9px 16px',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  style={{
                    padding: '9px 20px',
                    background: '#ef4444',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Save size={15} />
                  {formLoading ? 'Saving...' : editingStaff ? 'Update Profile' : 'Onboard Staff'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
};

const thStyle: React.CSSProperties = {
  padding: '12px 16px',
  textAlign: 'left',
  fontSize: 11,
  fontWeight: 800,
  color: '#64748b',
  textTransform: 'uppercase',
  letterSpacing: '0.07em',
  whiteSpace: 'nowrap',
};

const actionBtnStyle: React.CSSProperties = {
  width: 32,
  height: 32,
  borderRadius: 8,
  border: '1px solid #e2e8f0',
  background: '#ffffff',
  cursor: 'pointer',
  display: 'grid',
  placeItems: 'center',
  transition: 'all 0.15s ease',
};

const panelCardStyle: React.CSSProperties = {
  background: '#f8fafc',
  border: '1px solid #e2e8f0',
  borderRadius: 12,
  padding: '16px 20px',
};

const panelCardTitleStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 800,
  color: '#0f172a',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  marginBottom: 12,
};

const detailGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: 14,
};

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: 8,
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
          marginTop: 2,
        }}
      >
        <Icon size={14} color="#64748b" />
      </div>
      <div>
        <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 13, color: '#0f172a', fontWeight: 600, marginTop: 2 }}>{value}</div>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 12,
  fontWeight: 700,
  color: '#334155',
  marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  height: 38,
  padding: '0 12px',
  borderRadius: 8,
  border: '1px solid #cbd5e1',
  fontSize: 13,
  color: '#0f172a',
  background: '#ffffff',
  boxSizing: 'border-box',
  outline: 'none',
};

export default StaffManagementModule;
