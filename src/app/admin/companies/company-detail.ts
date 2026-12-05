import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import {
  AdminCompanyService,
  Company,
  COMPANY_STATUS_LABELS,
  CompanyStatus,
  Store,
  StoreRequest,
} from '../../core/admin-company.service';
import { AdminLocationService, LocationItem } from '../../core/admin-location.service';
import { errorText } from '../../core/http-error';
import {
  buildCompanyForm,
  CompanyFields,
  companyFormValue,
  toCompanyRequest,
} from './company-fields';

@Component({
  selector: 'app-company-detail',
  imports: [ReactiveFormsModule, RouterLink, CompanyFields],
  template: `
    <a routerLink="/admin/kompanite" class="back">← Kompanitë</a>

    @if (loading()) {
      <p class="muted">Duke ngarkuar...</p>
    } @else if (company(); as c) {
      <div class="title">
        <div class="title-left">
          <h1>{{ c.name }}</h1>
          <span class="badge" [class]="c.status">{{ statusLabels[c.status] }}</span>
        </div>
        <div class="title-actions">
          @if (c.status !== 'ACTIVE') {
            <button class="btn" (click)="setStatus('ACTIVE')" [disabled]="saving()">
              Aktivizo
            </button>
          }
          @if (c.status !== 'SUSPENDED') {
            <button class="btn ghost danger" (click)="setStatus('SUSPENDED')" [disabled]="saving()">
              Pezullo
            </button>
          }
        </div>
      </div>

      @if (error()) {
        <div class="alert">{{ error() }}</div>
      }

      <section class="card">
        <h2>Të dhënat</h2>
        <form [formGroup]="form" (ngSubmit)="saveInfo()">
          <app-company-fields [form]="form" />
          <div class="actions">
            <button type="submit" class="btn primary" [disabled]="saving() || form.pristine">
              Ruaj ndryshimet
            </button>
            @if (savedInfo()) {
              <span class="ok">U ruajt.</span>
            }
          </div>
        </form>
      </section>

      <section class="card">
        <div class="section-head">
          <h2>Dyqanet ({{ stores().length }})</h2>
          @if (!showStoreForm()) {
            <button class="btn" (click)="newStore()">Shto dyqan</button>
          }
        </div>

        @if (showStoreForm()) {
          <form class="store-form" [formGroup]="storeForm" (ngSubmit)="saveStore()">
            <h3>{{ editingStore() ? 'Ndrysho dyqanin' : 'Dyqan i ri' }}</h3>
            <div class="grid">
              <label class="field">
                <span>Emri *</span>
                <input
                  formControlName="name"
                  maxlength="120"
                  placeholder="p.sh. TEG"
                  [class.invalid]="storeBad('name')"
                />
              </label>
              <label class="field">
                <span>Lokacioni *</span>
                <select formControlName="locationId" [class.invalid]="storeBad('locationId')">
                  <option [ngValue]="null" disabled>Zgjidh qytetin</option>
                  @for (l of locations(); track l.id) {
                    <option [ngValue]="l.id">{{ l.name }}{{ l.active ? '' : ' (joaktiv)' }}</option>
                  }
                </select>
              </label>
              <label class="field wide">
                <span>Adresa</span>
                <input formControlName="address" maxlength="255" />
              </label>
              <label class="field">
                <span>Telefoni</span>
                <input formControlName="phone" maxlength="20" />
              </label>
              <label class="field">
                <span>Orari</span>
                <input formControlName="openingHours" maxlength="60" placeholder="09:00-21:00" />
              </label>
              @if (editingStore()) {
                <label class="check wide">
                  <input type="checkbox" formControlName="active" /> Aktiv
                </label>
              }
            </div>
            <div class="actions">
              <button type="submit" class="btn primary" [disabled]="saving()">Ruaj dyqanin</button>
              <button type="button" class="btn ghost" (click)="showStoreForm.set(false)">
                Anulo
              </button>
            </div>
          </form>
        }

        <table>
          <thead>
            <tr>
              <th>Dyqani</th>
              <th>Lokacioni</th>
              <th>Adresa</th>
              <th>Orari</th>
              <th>Statusi</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (s of stores(); track s.id) {
              <tr [class.inactive]="!s.active">
                <td class="strong">{{ s.name }}</td>
                <td>{{ s.locationName }}</td>
                <td>{{ s.address || '–' }}</td>
                <td>{{ s.openingHours || '–' }}</td>
                <td>
                  <span class="badge" [class.ACTIVE]="s.active">{{
                    s.active ? 'Aktiv' : 'Joaktiv'
                  }}</span>
                </td>
                <td class="right">
                  <button class="btn ghost" (click)="editStore(s)">Ndrysho</button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="muted">Kjo kompani nuk ka dyqane ende.</td>
              </tr>
            }
          </tbody>
        </table>
      </section>

      <section class="card">
        <h2>Stafi ({{ c.userCount }})</h2>
        <p class="muted">Menaxhimi i managerëve dhe operatorëve vjen së shpejti.</p>
      </section>
    } @else {
      <p class="muted">Kompania nuk u gjet.</p>
    }
  `,
  styles: `
    .back {
      display: inline-block;
      color: #6b7280;
      text-decoration: none;
      font-size: 14px;
      margin-bottom: 12px;
    }
    .back:hover {
      color: #18202e;
    }
    .title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .title-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .title-actions {
      display: flex;
      gap: 8px;
    }
    h1 {
      margin: 0;
      font-size: 28px;
      color: #18202e;
    }
    h2 {
      margin: 0 0 16px;
      font-size: 18px;
      color: #18202e;
    }
    h3 {
      margin: 0 0 14px;
      font-size: 16px;
      color: #18202e;
    }
    .muted {
      color: #6b7280;
      margin: 0;
    }
    .alert {
      background: #fef2f2;
      color: #b91c1c;
      padding: 10px 12px;
      border-radius: 8px;
      margin-bottom: 16px;
      font-size: 14px;
    }
    .ok {
      color: #047857;
      font-size: 14px;
      align-self: center;
    }

    .card {
      background: #fff;
      border: 1px solid #e7e5e4;
      border-radius: 10px;
      padding: 20px;
      margin-bottom: 20px;
    }
    .card > form {
      max-width: 760px;
    }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .section-head h2 {
      margin: 0;
    }
    .actions {
      display: flex;
      gap: 10px;
      margin-top: 18px;
    }

    .store-form {
      background: #fafaf9;
      border: 1px solid #e7e5e4;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 16px;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px 16px;
    }
    .wide {
      grid-column: 1 / -1;
    }
    .field span {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: #374151;
      margin-bottom: 5px;
    }
    .field input,
    .field select {
      width: 100%;
      box-sizing: border-box;
      padding: 9px 12px;
      font-size: 15px;
      border: 1px solid #d6d3d1;
      border-radius: 8px;
      outline: none;
      background: #fff;
    }
    .field input:focus,
    .field select:focus {
      border-color: #18202e;
      box-shadow: 0 0 0 3px rgba(24, 32, 46, 0.1);
    }
    .invalid {
      border-color: #dc2626 !important;
    }
    .check {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: #374151;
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
      padding: 10px 12px;
      border-bottom: 1px solid #e7e5e4;
    }
    td {
      padding: 10px 12px;
      border-bottom: 1px solid #f0efed;
      vertical-align: middle;
    }
    tr:last-child td {
      border-bottom: 0;
    }
    tr.inactive td {
      color: #9ca3af;
    }
    .strong {
      font-weight: 600;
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

    .btn {
      padding: 8px 14px;
      font-size: 14px;
      border-radius: 6px;
      border: 1px solid #18202e;
      background: #18202e;
      color: #fff;
      cursor: pointer;
    }
    .btn.primary {
      padding: 9px 18px;
      font-weight: 600;
    }
    .btn.ghost {
      background: transparent;
      color: #374151;
      border-color: #e5e7eb;
    }
    .btn.ghost:hover {
      background: #f5f5f4;
    }
    .btn.danger {
      color: #b91c1c;
    }
    .btn:disabled {
      opacity: 0.5;
      cursor: default;
    }

    @media (max-width: 700px) {
      .grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class CompanyDetailPage {
  private api = inject(AdminCompanyService);
  private locationsApi = inject(AdminLocationService);
  private route = inject(ActivatedRoute);

  readonly statusLabels = COMPANY_STATUS_LABELS;
  private readonly id = Number(this.route.snapshot.paramMap.get('id'));

  company = signal<Company | null>(null);
  stores = signal<Store[]>([]);
  locations = signal<LocationItem[]>([]);

  loading = signal(true);
  saving = signal(false);
  error = signal<string | null>(null);
  savedInfo = signal(false);

  form = buildCompanyForm();

  showStoreForm = signal(false);
  editingStore = signal<Store | null>(null);
  storeForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(120)],
    }),
    locationId: new FormControl<number | null>(null, [Validators.required]),
    address: new FormControl('', { nonNullable: true }),
    phone: new FormControl('', { nonNullable: true }),
    openingHours: new FormControl('', { nonNullable: true }),
    active: new FormControl(true, { nonNullable: true }),
  });

  constructor() {
    forkJoin({
      company: this.api.get(this.id),
      stores: this.api.stores(this.id),
      locations: this.locationsApi.list(),
    }).subscribe({
      next: ({ company, stores, locations }) => {
        this.setCompany(company);
        this.stores.set(stores);
        this.locations.set([...locations].sort((a, b) => a.name.localeCompare(b.name, 'sq')));
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(errorText(e));
        this.loading.set(false);
      },
    });
  }

  saveInfo(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.start();
    this.api.update(this.id, toCompanyRequest(this.form)).subscribe({
      next: (c) => {
        this.setCompany(c);
        this.saving.set(false);
        this.savedInfo.set(true);
        setTimeout(() => this.savedInfo.set(false), 2500);
      },
      error: (e) => this.fail(e),
    });
  }

  setStatus(status: CompanyStatus): void {
    if (
      status === 'SUSPENDED' &&
      !confirm('Pezullimi e heq kompaninë nga faqja dhe stafi i saj nuk hyn dot në panel. Vazhdo?')
    ) {
      return;
    }
    this.start();
    this.api.setStatus(this.id, status).subscribe({
      next: (c) => {
        this.company.set(c);
        this.saving.set(false);
      },
      error: (e) => this.fail(e),
    });
  }

  newStore(): void {
    this.editingStore.set(null);
    this.storeForm.reset({
      name: '',
      locationId: null,
      address: '',
      phone: '',
      openingHours: '',
      active: true,
    });
    this.showStoreForm.set(true);
  }

  editStore(s: Store): void {
    this.editingStore.set(s);
    this.storeForm.reset({
      name: s.name,
      locationId: s.locationId,
      address: s.address ?? '',
      phone: s.phone ?? '',
      openingHours: s.openingHours ?? '',
      active: s.active,
    });
    this.showStoreForm.set(true);
  }

  storeBad(name: 'name' | 'locationId'): boolean {
    const c = this.storeForm.controls[name];
    return c.invalid && c.touched;
  }

  saveStore(): void {
    if (this.storeForm.invalid) {
      this.storeForm.markAllAsTouched();
      return;
    }
    const v = this.storeForm.getRawValue();
    const req: StoreRequest = {
      locationId: v.locationId!,
      name: v.name.trim(),
      address: v.address.trim() || null,
      phone: v.phone.trim() || null,
      openingHours: v.openingHours.trim() || null,
      active: v.active,
    };
    const editing = this.editingStore();
    const request = editing
      ? this.api.updateStore(this.id, editing.id, req)
      : this.api.createStore(this.id, req);

    this.start();
    request.subscribe({
      next: (saved) => {
        this.stores.update((list) =>
          editing ? list.map((x) => (x.id === saved.id ? saved : x)) : [...list, saved],
        );
        this.company.update((c) => (c ? { ...c, storeCount: this.stores().length } : c));
        this.showStoreForm.set(false);
        this.saving.set(false);
      },
      error: (e) => this.fail(e),
    });
  }

  private setCompany(c: Company): void {
    this.company.set(c);
    this.form.reset(companyFormValue(c));
  }

  private start(): void {
    this.saving.set(true);
    this.error.set(null);
  }

  private fail(e: unknown): void {
    this.error.set(errorText(e));
    this.saving.set(false);
  }
}
