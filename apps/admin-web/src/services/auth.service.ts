import { getProvisionedAccounts } from '../config/restaurants';

export interface UserMembership {
  id: string;
  restaurantId: string;
  restaurantName?: string;
  branchId?: string | null;
  branchName?: string | null;
  role: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  roles: string[];
  memberships: UserMembership[];
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

const API_BASE = 'http://localhost:3000/api/v1/auth';

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const cleanEmail = email.toLowerCase().trim();

    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      if (res.ok) {
        const data: LoginResponse = await res.json();
        localStorage.setItem('ebiz_token', data.accessToken);
        localStorage.setItem('ebiz_refresh_token', data.refreshToken);
        localStorage.setItem('ebiz_user', JSON.stringify(data.user));
        return data;
      }
    } catch {
      // API offline, fall through to provisioned demo accounts
    }

    // Check provisioned local & newly created accounts
    const provisioned = getProvisionedAccounts();
    const found = provisioned.find((a) => a.email.toLowerCase() === cleanEmail);

    if (found) {
      if (password !== (found.password || 'Password123!')) {
        throw new Error('Invalid credentials');
      }

      const user: User = {
        id: found.id,
        email: found.email,
        firstName: found.name.split(' ')[0] || found.name,
        lastName: found.name.split(' ').slice(1).join(' ') || found.role,
        phone: '+91 98220 00000',
        roles: [found.role],
        memberships: [
          {
            id: `M-${found.id}`,
            restaurantId: found.restaurantName,
            restaurantName: found.restaurantName,
            branchId: found.branchName,
            branchName: found.branchName,
            role: found.role,
          },
        ],
      };

      const token = `ebiz_token_${Date.now()}`;
      localStorage.setItem('ebiz_token', token);
      localStorage.setItem('ebiz_refresh_token', `ebiz_refresh_${Date.now()}`);
      localStorage.setItem('ebiz_user', JSON.stringify(user));

      if (found.restaurantName && found.restaurantName !== 'All Restaurants') {
        localStorage.setItem('ebiz_active_restaurant', found.restaurantName);
      }

      return {
        accessToken: token,
        refreshToken: `ebiz_refresh_${Date.now()}`,
        user,
      };
    }

    throw new Error('Invalid email or password');
  },

  async getMe(): Promise<User | null> {
    const token = localStorage.getItem('ebiz_token');
    if (!token) return null;

    try {
      const res = await fetch(`${API_BASE}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const user: User = await res.json();
        localStorage.setItem('ebiz_user', JSON.stringify(user));
        return user;
      }
    } catch {
      // Fall through to local session
    }

    return this.getCurrentUser();
  },

  logout() {
    localStorage.removeItem('ebiz_token');
    localStorage.removeItem('ebiz_refresh_token');
    localStorage.removeItem('ebiz_user');
  },

  getCurrentUser(): User | null {
    const saved = localStorage.getItem('ebiz_user');
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  },

  getToken(): string | null {
    return localStorage.getItem('ebiz_token');
  },
};
