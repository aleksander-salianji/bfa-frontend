export type Role = 'SUPER_ADMIN' | 'MANAGER' | 'OPERATOR';

export interface User {
  id: number;
  firstName: string;
  lastName: string | null;
  email: string;
  phone: string | null;
  role: Role;
  companyId: number | null;
  companyName: string | null;
  storeId: number | null;
  storeName: string | null;
  active: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: 'Superadmin',
  MANAGER: 'Manager',
  OPERATOR: 'Operator',
};
