import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import {
  AdminCompanyService,
  Company,
  COMPANY_STATUS_LABELS,
  CompanyStatus,
} from '../../core/admin-company.service';
import { errorText } from '../../core/http-error';
import { buildCompanyForm, CompanyFields, toCompanyRequest } from './company-fields';

@Component({
  selector: 'app-companies',
  imports: [FormsModule, ReactiveFormsModule, RouterLink, DatePipe, CompanyFields],
  template: `
    <div class="head">
      <div>
        <h1>Kompanitë</h1>
        <p class="muted">Bizneset partnere të platformës.</p>
      </div>
      @if (!showForm()) {
        <button class="btn primary" (click)="openForm()">Shto kompani</button>
      }
    </div>

    @if (error()) {
      <div class="alert">{{ error() }}</div>
    }

    @if (showForm()) {
      <form class="card form-card" [formGroup]="form" (ngSubmit)="save()">
        <h2>Kompani e re</h2>
        <app-company-fields [form]="form" />
        <div class="actions">
          <button type="submit" class="btn primary" [disabled]="saving()">
            {{ saving() ? 'Duke ruajtur...' : 'Krijo kompaninë' }}
          </button>
          <button type="button" class="btn ghost" (click)="showForm.set(false)">Anulo</button>
        </div>
      </form>
    }

    <div class="filters">
      <input class="search" [(ngModel)]="search" placeholder="Kërko sipas emrit ose NIPT-it" />
      <select [(ngModel)]="status">
        <option value="">Të gjitha</option>
        @for (s of statuses; track s) {
          <option [value]="s">{{ statusLabels[s] }}</option>
        }
      </select>
    </div>

    <div class="card table-card">
      <table>
        <thead>
          <tr>
            <th>Kompania</th>
            <th>Statusi</th>
            <th class="right">Komisioni</th>
            <th class="right">Dyqane</th>
            <th class="right">Stafi</th>
            <th class="right">Krijuar</th>
          </tr>
        </thead>
        <tbody>
          @for (c of filtered(); track c.id) {
            <tr>
              <td>
                <a [routerLink]="['/admin/kompanite', c.id]" class="name">{{ c.name }}</a>
                @if (c.nipt) {
                  <div class="sub">{{ c.nipt }}</div>
                }
              </td>
              <td><span class="badge" [class]="c.status">{{ statusLabels[c.status] }}</span></td>
              <td class="right">{{ c.commissionPercent }}%</td>
              <td class="right">{{ c.storeCount }}</td>
              <td class="right">{{ c.userCount }}</td>
              <td class="right">{{ c.createdAt | date: 'dd.MM.yyyy' }}</td>
            </tr>
          } @empty {
            <tr>
              <td colspan="6" class="muted">
                {{ loading() ? 'Duke ngarkuar...' : companies().length ? 'Asnjë kompani nuk përputhet me kërkimin.' : 'Nuk ka kompani ende.' }}
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 20px; }
    h1 { margin: 0 0 4px; font-size: 28px; color: #18202e; }
    h2 { margin: 0 0 16px; font-size: 18px; color: #18202e; }
    .muted { color: #6b7280; margin: 0; }
    .alert { background: #fef2f2; color: #b91c1c; padding: 10px 12px; border-radius: 8px; margin-bottom: 16px; font-size: 14px; }

    .card { background: #fff; border: 1px solid #e7e5e4; border-radius: 10px; }
    .form-card { padding: 20px; margin-bottom: 24px; max-width: 760px; }
    .actions { display: flex; gap: 10px; margin-top: 18px; }

    .filters { display: flex; gap: 10px; margin-bottom: 14px; }
    .search { flex: 1; max-width: 360px; }
    .filters input, .filters select { padding: 9px 12px; font-size: 15px; border: 1px solid #d6d3d1; border-radius: 8px; background: #fff; outline: none; }
    .filters input:focus, .filters select:focus { border-color: #18202e; }

    .table-card { overflow: hidden; }
    table { width: 100%; border-collapse: collapse; font-size: 15px; }
    th { text-align: left; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .04em; color: #6b7280; padding: 12px 16px; border-bottom: 1px solid #e7e5e4; background: #fafaf9; }
    td { padding: 10px 16px; border-bottom: 1px solid #f0efed; vertical-align: middle; }
    tr:last-child td { border-bottom: 0; }
    .right { text-align: right; }
    .name { color: #18202e; font-weight: 600; text-decoration: none; }
    .name:hover { text-decoration: underline; }
    .sub { color: #9ca3af; font-size: 13px; }

    .badge { display: inline-block; font-size: 12px; font-weight: 600; padding: 3px 8px; border-radius: 999px; background: #f3f4f6; color: #6b7280; }
    .badge.ACTIVE { background: #ecfdf5; color: #047857; }
    .badge.PENDING { background: #fffbeb; color: #b45309; }
    .badge.SUSPENDED { background: #fef2f2; color: #b91c1c; }

    .btn { padding: 8px 14px; font-size: 14px; border-radius: 6px; border: 1px solid #18202e; background: #18202e; color: #fff; cursor: pointer; }
    .btn.primary { padding: 9px 18px; font-weight: 600; }
    .btn.ghost { background: transparent; color: #374151; border-color: #e5e7eb; }
    .btn.ghost:hover { background: #f5f5f4; }
    .btn:disabled { opacity: .5; cursor: default; }
  `,
})
export class CompaniesPage {
  private api = inject(AdminCompanyService);
  private router = inject(Router);

  readonly statusLabels = COMPANY_STATUS_LABELS;
  readonly statuses = Object.keys(COMPANY_STATUS_LABELS) as CompanyStatus[];

  companies = signal<Company[]>([]);
  loading = signal(true);
  saving = signal(false);
  error = signal<string | null>(null);

  search = signal('');
  status = signal<CompanyStatus | ''>('');

  showForm = signal(false);
  form = buildCompanyForm();

  filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const s = this.status();
    return this.companies().filter(
      (c) =>
        (!s || c.status === s) &&
        (!q || c.name.toLowerCase().includes(q) || (c.nipt ?? '').toLowerCase().includes(q)),
    );
  });

  constructor() {
    this.api.list().subscribe({
      next: (list) => {
        this.companies.set(list);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(errorText(e));
        this.loading.set(false);
      },
    });
  }

  openForm(): void {
    this.form.reset();
    this.error.set(null);
    this.showForm.set(true);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.api.create(toCompanyRequest(this.form)).subscribe({
      next: (c) => this.router.navigate(['/admin/kompanite', c.id]),
      error: (e) => {
        this.error.set(errorText(e));
        this.saving.set(false);
      },
    });
  }
}
