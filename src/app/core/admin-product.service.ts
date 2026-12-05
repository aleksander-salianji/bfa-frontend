import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from './api.config';
import { Product } from './product.model';

export type ProductInput = Omit<Product, 'id' | 'slug' | 'createdAt'>;

export interface AdminStats {
  products: number;
  active: number;
  featured: number;
  onSale: number;
}

@Injectable({ providedIn: 'root' })
export class AdminProductService {
  private http = inject(HttpClient);
  private url = `${API_URL}/admin/products`;

  stats() { return this.http.get<AdminStats>(`${API_URL}/admin/stats`); }
  list() { return this.http.get<Product[]>(this.url); }
  get(id: number) { return this.http.get<Product>(`${this.url}/${id}`); }
  create(body: ProductInput) { return this.http.post<Product>(this.url, body); }
  update(id: number, body: ProductInput) { return this.http.put<Product>(`${this.url}/${id}`, body); }
  delete(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}