export type GovernmentIdType = 'AADHAAR' | 'PAN' | 'VOTER_ID' | 'PASSPORT';
export type StaffDepartment =
  | 'FRONT_DESK'
  | 'SERVICE_WAITER'
  | 'KITCHEN'
  | 'CASHIER'
  | 'HOUSEKEEPING'
  | 'MANAGEMENT';
export type EmploymentStatus = 'ACTIVE' | 'ON_LEAVE' | 'SUSPENDED' | 'TERMINATED';
export type DutyStatus = 'ON_DUTY' | 'ON_BREAK' | 'OFF_DUTY';
export type ShiftType = 'MORNING' | 'EVENING' | 'NIGHT' | 'SPLIT';
export type StaffRole =
  | 'PLATFORM_ADMIN'
  | 'ORGANIZATION_OWNER'
  | 'BRANCH_MANAGER'
  | 'CASHIER'
  | 'WAITER'
  | 'KITCHEN_STAFF';

export interface StaffMembership {
  id: string;
  restaurantId: string;
  restaurantName?: string;
  branchId?: string | null;
  branchName?: string | null;
  role: StaffRole;
}

export interface StaffProfileData {
  id: string;
  userId: string;
  fullName: string;
  avatarUrl?: string | null;
  phone?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  dateOfBirth?: string | null;
  governmentIdType?: GovernmentIdType | null;
  governmentIdNumber?: string | null;
  documentUrl?: string | null;
  employeeCode: string;
  department: StaffDepartment;
  designation?: string | null;
  dateOfJoining: string;
  employmentStatus: EmploymentStatus;
  dutyStatus: DutyStatus;
  assignedShift?: ShiftType | null;
  weeklyOffDay?: string | null;
  baseSalaryPaise?: number;
  bankAccountNumber?: string | null;
  ifscCode?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StaffMember {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  restaurant?: { id: string; name: string };
  branch?: { id: string; name: string } | null;
  role: StaffRole;
  memberships: StaffMembership[];
  staffProfile: StaffProfileData;
}

export interface StaffListParams {
  restaurantId?: string;
  branchId?: string;
  department?: StaffDepartment;
  role?: StaffRole;
  employmentStatus?: EmploymentStatus;
  dutyStatus?: DutyStatus;
  search?: string;
}

export interface CreateStaffDto {
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  employeeCode: string;
  restaurantId: string;
  branchId?: string;
  role: StaffRole;
  department: StaffDepartment;
  designation?: string;
  phone?: string;
  assignedShift?: ShiftType;
  weeklyOffDay?: string;
  baseSalaryPaise?: number;
  dateOfJoining?: string;
  governmentIdType?: GovernmentIdType;
  governmentIdNumber?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  notes?: string;
}

const API_BASE = 'http://localhost:3000/api/v1/staff';

function getToken(): string {
  return localStorage.getItem('ebiz_token') ?? '';
}

function authHeaders(extra?: Record<string, string>): HeadersInit {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
    ...extra,
  };
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message ?? 'Request failed');
  }
  return res.json() as Promise<T>;
}

export const staffService = {
  async list(params: StaffListParams = {}): Promise<StaffMember[]> {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') qs.set(k, String(v));
    }
    const url = `${API_BASE}${qs.toString() ? `?${qs.toString()}` : ''}`;
    const res = await fetch(url, { headers: authHeaders() });
    return handleResponse<StaffMember[]>(res);
  },

  async getById(id: string): Promise<StaffMember> {
    const res = await fetch(`${API_BASE}/${id}`, { headers: authHeaders() });
    return handleResponse<StaffMember>(res);
  },

  async create(dto: CreateStaffDto, idempotencyKey: string): Promise<StaffMember> {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: authHeaders({ 'idempotency-key': idempotencyKey }),
      body: JSON.stringify(dto),
    });
    return handleResponse<StaffMember>(res);
  },

  async update(
    id: string,
    dto: Partial<CreateStaffDto>,
    idempotencyKey: string,
  ): Promise<StaffProfileData> {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'PATCH',
      headers: authHeaders({ 'idempotency-key': idempotencyKey }),
      body: JSON.stringify(dto),
    });
    return handleResponse<StaffProfileData>(res);
  },

  async updateDuty(id: string, dutyStatus: DutyStatus): Promise<void> {
    const res = await fetch(`${API_BASE}/${id}/duty`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ dutyStatus }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: res.statusText }));
      throw new Error((err as { message?: string }).message ?? 'Failed to update duty status');
    }
  },

  async softDelete(id: string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    return handleResponse<{ message: string }>(res);
  },
};
