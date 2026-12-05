import { DatePipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import {
  AdminCompanyService,
  Company,
  COMPANY_STATUS_LABELS,
  CompanyStatus,
} from '../../core/admin-company.service';
import { AdminLocationService, LocationItem } from '../../core/admin-location.service';
import { API_URL } from '../../core/api.config';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe],
  template: `
    <div class="head">
      <h1>Dashboard</h1>
      <p class="muted">Mirë se erdhe, {{ auth.displayName() }}.</p>
    </div>

    @if (auth.isSuperAdmin()) {
      @if (error()) {
        <div class="alert">{{ error() }}</div>
      }

      <div class="cards">
        <div class="card stat">
          <div class="num">{{ loading() ? '–' : activeCompanies() }}</div>
          <div class="label">Kompani aktive</div>
          @if (pendingCompanies() > 0) {
            <div class="hint">{{ pendingCompanies() }} në pritje</div>
          }
        </div>
        <div class="card stat">
          <div class="num">{{ loading() ? '–' : storeCount() }}</div>
          <div class="label">Dyqane</div>
        </div>
        <a class="card stat link" routerLink="/admin/lokacionet">
          <div class="num">{{ loading() ? '–' : activeLocations() }}</div>
          <div class="label">Lokacione aktive</div>
        </a>
        <div class="card stat">
          <div class="num">{{ loading() ? '–' : productCount() }}</div>
          <div class="label">Produkte në platformë</div>
        </div>
      </div>

      <h2>Kompanitë e fundit</h2>
      <div class="card table-card">
        <table>
          <thead>
            <tr>
              <th>Kompania</th>
              <th>Statusi</th>
              <th class="right">Dyqane</th>
              <th class="right">Stafi</th>
              <th class="right">Krijuar</th>
            </tr>
          </thead>
          <tbody>
            @for (c of recent(); track c.id) {
              <tr>
                <td>{{ c.name }}</td>
                <td>
                  <span class="badge" [class]="c.status">{{ statusLabel(c.status) }}</span>
                </td>
                <td class="right">{{ c.storeCount }}</td>
                <td class="right">{{ c.userCount }}</td>
                <td class="right">{{ c.createdAt | date: 'dd.MM.yyyy' }}</td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5" class="muted">
                  {{ loading() ? 'Duke ngarkuar...' : 'Nuk ka kompani ende.' }}
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <div class="card info">
        @if (auth.user(); as u) {
          <div class="row">
            <span>Roli</span><strong>{{ auth.roleLabel() }}</strong>
          </div>
          @if (u.companyName) {
            <div class="row">
              <span>Kompania</span><strong>{{ u.companyName }}</strong>
            </div>
          }
          @if (u.storeName) {
            <div class="row">
              <span>Dyqani</span><strong>{{ u.storeName }}</strong>
            </div>
          }
        }
        <p class="muted small">Statistikat e biznesit do të shfaqen këtu.</p>
      </div>
    }
  `,
  styles: `
    .head {
      margin-bottom: 24px;
    }
    h1 {
      margin: 0 0 4px;
      font-size: 28px;
      color: #18202e;
    }
    h2 {
      margin: 32px 0 12px;
      font-size: 18px;
      color: #18202e;
    }
    .muted {
      color: #6b7280;
      margin: 0;
    }
    .small {
      font-size: 14px;
      margin-top: 12px;
    }
    .alert {
      background: #fef2f2;
      color: #b91c1c;
      padding: 10px 12px;
      border-radius: 8px;
      margin-bottom: 16px;
      font-size: 14px;
    }

    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }
    .card {
      background: #fff;
      border: 1px solid #e7e5e4;
      border-radius: 10px;
    }
    .stat {
      padding: 20px;
      color: inherit;
      text-decoration: none;
    }
    .stat.link:hover {
      border-color: #c7c4c0;
    }
    .num {
      font-size: 30px;
      font-weight: 700;
      color: #18202e;
    }
    .label {
      color: #4b5563;
      margin-top: 6px;
      font-size: 14px;
    }
    .hint {
      color: #b45309;
      font-size: 13px;
      margin-top: 4px;
    }

    .table-card {
      overflow: hidden;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 15px;
    }
    th {
      text-align: left;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #6b7280;
      padding: 12px 16px;
      border-bottom: 1px solid #e7e5e4;
      background: #fafaf9;
    }
    td {
      padding: 10px 16px;
      border-bottom: 1px solid #f0efed;
    }
    tr:last-child td {
      border-bottom: 0;
    }
    .right {
      text-align: right;
    }

    .badge {
      display: inline-block;
      font-size: 12px;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 999px;
      background: #f3f4f6;
      color: #6b7280;
    }
    .badge.ACTIVE {
      background: #ecfdf5;
      color: #047857;
    }
    .badge.PENDING {
      background: #fffbeb;
      color: #b45309;
    }
    .badge.SUSPENDED {
      background: #fef2f2;
      color: #b91c1c;
    }

    .info {
      padding: 20px;
      max-width: 480px;
    }
    .row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #f0efed;
    }
    .row span {
      color: #6b7280;
    }
  `,
})
export class Dashboard {
  readonly auth = inject(AuthService);
  private companiesApi = inject(AdminCompanyService);
  private locationsApi = inject(AdminLocationService);
  private http = inject(HttpClient);

  loading = signal(false);
  error = signal<string | null>(null);
  companies = signal<Company[]>([]);
  locations = signal<LocationItem[]>([]);
  productCount = signal(0);

  activeCompanies = computed(() => this.companies().filter((c) => c.status === 'ACTIVE').length);
  pendingCompanies = computed(() => this.companies().filter((c) => c.status === 'PENDING').length);
  storeCount = computed(() => this.companies().reduce((sum, c) => sum + c.storeCount, 0));
  activeLocations = computed(() => this.locations().filter((l) => l.active).length);
  recent = computed(() => this.companies().slice(0, 5));

  constructor() {
    if (this.auth.isSuperAdmin()) {
      this.load();
    }
  }

  statusLabel(status: CompanyStatus): string {
    return COMPANY_STATUS_LABELS[status];
  }

  private load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      companies: this.companiesApi.list(),
      locations: this.locationsApi.list(),
      products: this.http.get<unknown[]>(`${API_URL}/products`),
    }).subscribe({
      next: ({ companies, locations, products }) => {
        this.companies.set(companies);
        this.locations.set(locations);
        this.productCount.set(products.length);
        this.loading.set(false);
      },
      error: (e) => {
        this.loading.set(false);
        const msg =
          e instanceof HttpErrorResponse && e.status === 0
            ? 'Nuk u lidhëm me serverin.'
            : e?.error?.message;
        this.error.set(msg || 'Të dhënat nuk u ngarkuan.');
      },
    });
  }
}
