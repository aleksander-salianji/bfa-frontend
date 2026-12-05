import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { API_URL } from './api.config';

export interface LocationItem {
  id: number;
  name: string;
  active: boolean;
  latitude: number | null;
  longitude: number | null;
}

export interface LocationRequest {
  name: string;
  active?: boolean;
  latitude: number | null;
  longitude: number | null;
}

@Injectable({ providedIn: 'root' })
export class AdminLocationService {
  private http = inject(HttpClient);
  private url = `${API_URL}/admin/locations`;

  list() {
    return this.http.get<LocationItem[]>(this.url);
  }

  create(req: LocationRequest) {
    return this.http.post<LocationItem>(this.url, req);
  }

  update(id: number, req: LocationRequest) {
    return this.http.put<LocationItem>(`${this.url}/${id}`, req);
  }

  delete(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
