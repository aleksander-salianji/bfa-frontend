import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { API_URL } from './api.config';

export type CompanyStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED';

export const COMPANY_STATUS_LABELS: Record<CompanyStatus, string> = {
  PENDING: 'Në pritje',
  ACTIVE: 'Aktive',
  SUSPENDED: 'E pezulluar',
};

export interface Company {
  id: number;
  name: string;
  nipt: string | null;
  email: string | null;
  phone: string | null;
  logoUrl: string | null;
  description: string | null;
  commissionPercent: number;
  status: CompanyStatus;
  createdAt: string;
  storeCount: number;
  userCount: number;
}

export interface CompanyRequest {
  name: string;
  nipt?: string | null;
  email?: string | null;
  phone?: string | null;
  logoUrl?: string | null;
  description?: string | null;
  commissionPercent: number;
}

export interface Store {
  id: number;
  companyId: number;
  companyName: string;
  locationId: number;
  locationName: string;
  name: string;
  address: string | null;
  phone: string | null;
  openingHours: string | null;
  active: boolean;
}

export interface StoreRequest {
  locationId: number;
  name: string;
  address?: string | null;
  phone?: string | null;
  openingHours?: string | null;
  active?: boolean;
}

@Injectable({ providedIn: 'root' })
export class AdminCompanyService {
  private http = inject(HttpClient);
  private url = `${API_URL}/admin/companies`;

  list() {
    return this.http.get<Company[]>(this.url);
  }

  get(id: number) {
    return this.http.get<Company>(`${this.url}/${id}`);
  }

  create(req: CompanyRequest) {
    return this.http.post<Company>(this.url, req);
  }

  update(id: number, req: CompanyRequest) {
    return this.http.put<Company>(`${this.url}/${id}`, req);
  }

  setStatus(id: number, status: CompanyStatus) {
    return this.http.patch<Company>(`${this.url}/${id}/status`, { status });
  }

  stores(companyId: number) {
    return this.http.get<Store[]>(`${this.url}/${companyId}/stores`);
  }

  createStore(companyId: number, req: StoreRequest) {
    return this.http.post<Store>(`${this.url}/${companyId}/stores`, req);
  }

  updateStore(companyId: number, storeId: number, req: StoreRequest) {
    return this.http.put<Store>(`${this.url}/${companyId}/stores/${storeId}`, req);
  }
}
