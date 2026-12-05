import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';

import { AdminLocationService, LocationItem } from '../../core/admin-location.service';

function sortByName(list: LocationItem[]): LocationItem[] {
  return [...list].sort((a, b) => a.name.localeCompare(b.name, 'sq'));
}

@Component({
  selector: 'app-locations',
  imports: [FormsModule],
  template: `
    <div class="head">
      <h1>Lokacionet</h1>
      <p class="muted">
        Qytetet ku operon platforma. Kompanitë hapin dyqane vetëm në lokacione aktive.
      </p>
    </div>

    @if (error()) {
      <div class="alert">{{ error() }}</div>
    }

    <form class="add" (ngSubmit)="add()">
      <input
        name="newName"
        [(ngModel)]="newName"
        placeholder="Emri i qytetit, p.sh. Berat"
        maxlength="80"
      />
      <button type="submit" class="btn primary" [disabled]="saving() || !newName().trim()">
        Shto
      </button>
    </form>

    @if (loading()) {
      <p class="muted">Duke ngarkuar...</p>
    } @else {
      <div class="card">
        <table>
          <thead>
            <tr>
              <th>Emri</th>
              <th>Statusi</th>
              <th class="right">Veprime</th>
            </tr>
          </thead>
          <tbody>
            @for (l of locations(); track l.id) {
              <tr [class.inactive]="!l.active">
                <td>
                  @if (editingId() === l.id) {
                    <input
                      class="edit"
                      [(ngModel)]="editName"
                      maxlength="80"
                      (keydown.enter)="saveEdit(l)"
                      (keydown.escape)="cancelEdit()"
                    />
                  } @else {
                    {{ l.name }}
                  }
                </td>
                <td>
                  <span class="badge" [class.on]="l.active">{{
                    l.active ? 'Aktiv' : 'Joaktiv'
                  }}</span>
                </td>
                <td class="right actions">
                  @if (editingId() === l.id) {
                    <button class="btn" (click)="saveEdit(l)" [disabled]="saving()">Ruaj</button>
                    <button class="btn ghost" (click)="cancelEdit()">Anulo</button>
                  } @else {
                    <button class="btn ghost" (click)="startEdit(l)">Ndrysho</button>
                    <button class="btn ghost" (click)="toggle(l)" [disabled]="saving()">
                      {{ l.active ? 'Çaktivizo' : 'Aktivizo' }}
                    </button>
                    <button class="btn ghost danger" (click)="remove(l)" [disabled]="saving()">
                      Fshi
                    </button>
                  }
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="3" class="muted">Nuk ka lokacione.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: `
    .head {
      margin-bottom: 20px;
    }
    h1 {
      margin: 0 0 4px;
      font-size: 28px;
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

    .add {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
      max-width: 520px;
    }
    input {
      flex: 1;
      padding: 9px 12px;
      font-size: 15px;
      border: 1px solid #d6d3d1;
      border-radius: 8px;
      outline: none;
      background: #fff;
    }
    input:focus {
      border-color: #18202e;
      box-shadow: 0 0 0 3px rgba(24, 32, 46, 0.1);
    }
    .edit {
      width: 100%;
      box-sizing: border-box;
      padding: 6px 10px;
    }

    .card {
      background: #fff;
      border: 1px solid #e7e5e4;
      border-radius: 10px;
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
      vertical-align: middle;
    }
    tr:last-child td {
      border-bottom: 0;
    }
    tr.inactive td:first-child {
      color: #9ca3af;
    }
    .right {
      text-align: right;
    }
    .actions {
      white-space: nowrap;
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
    .badge.on {
      background: #ecfdf5;
      color: #047857;
    }

    .btn {
      padding: 7px 12px;
      font-size: 14px;
      border-radius: 6px;
      border: 1px solid #18202e;
      background: #18202e;
      color: #fff;
      cursor: pointer;
      margin-left: 6px;
    }
    .btn.primary {
      padding: 9px 18px;
      margin-left: 0;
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
  `,
})
export class LocationsPage {
  private api = inject(AdminLocationService);

  locations = signal<LocationItem[]>([]);
  loading = signal(true);
  saving = signal(false);
  error = signal<string | null>(null);

  newName = signal('');
  editingId = signal<number | null>(null);
  editName = signal('');

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.list().subscribe({
      next: (list) => {
        this.locations.set(sortByName(list));
        this.loading.set(false);
      },
      error: (e) => {
        this.fail(e);
        this.loading.set(false);
      },
    });
  }

  add(): void {
    const name = this.newName().trim();
    if (!name) return;
    this.run(this.api.create({ name }), (created) => {
      this.locations.update((list) => sortByName([...list, created]));
      this.newName.set('');
    });
  }

  startEdit(l: LocationItem): void {
    this.editingId.set(l.id);
    this.editName.set(l.name);
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }

  saveEdit(l: LocationItem): void {
    const name = this.editName().trim();
    if (!name) return;
    this.run(this.api.update(l.id, { name }), (updated) => {
      this.replace(updated);
      this.editingId.set(null);
    });
  }

  toggle(l: LocationItem): void {
    this.run(this.api.update(l.id, { name: l.name, active: !l.active }), (updated) =>
      this.replace(updated),
    );
  }

  remove(l: LocationItem): void {
    if (!confirm(`Të fshihet "${l.name}"?`)) return;
    this.run(this.api.delete(l.id), () =>
      this.locations.update((list) => list.filter((x) => x.id !== l.id)),
    );
  }

  private run<T>(request: Observable<T>, done: (value: T) => void): void {
    this.saving.set(true);
    this.error.set(null);
    request.subscribe({
      next: (value) => {
        done(value);
        this.saving.set(false);
      },
      error: (e) => {
        this.fail(e);
        this.saving.set(false);
      },
    });
  }

  private replace(updated: LocationItem): void {
    this.locations.update((list) =>
      sortByName(list.map((x) => (x.id === updated.id ? updated : x))),
    );
  }

  private fail(e: unknown): void {
    let msg: string | null = null;
    if (e instanceof HttpErrorResponse) {
      msg = e.status === 0 ? 'Nuk u lidhëm me serverin.' : e.error?.message;
    }
    this.error.set(msg || 'Diçka shkoi keq. Provo përsëri.');
  }
}
