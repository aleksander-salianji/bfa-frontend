import {
  afterNextRender,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';
import { Observable } from 'rxjs';

import { AdminLocationService, LocationItem } from '../../core/admin-location.service';
import { errorText } from '../../core/http-error';

interface Point {
  lat: number;
  lng: number;
}

const ALBANIA: L.LatLngTuple = [41.15, 20.05];

function sortByName(list: LocationItem[]): LocationItem[] {
  return [...list].sort((a, b) => a.name.localeCompare(b.name, 'sq'));
}

function round(n: number): number {
  return Math.round(n * 1e6) / 1e6;
}

@Component({
  selector: 'app-locations',
  imports: [FormsModule],
  template: `
    <div class="head">
      <h1>Lokacionet</h1>
      <p class="muted">Qytetet ku operon platforma. Kompanitë hapin dyqane vetëm në lokacione aktive.</p>
    </div>

    @if (error()) {
      <div class="alert">{{ error() }}</div>
    }

    <div class="layout">
      <div class="card map-card">
        <div class="map-hint">
          @if (editingId(); as id) {
            Kliko në hartë për të ndryshuar pikën e <strong>{{ nameOf(id) }}</strong>.
          } @else if (pending()) {
            Pika u zgjodh. Shkruaj emrin dhe shtyp <strong>Shto</strong>.
          } @else {
            Kliko në hartë për të vendosur pikën e një qyteti të ri.
          }
        </div>
        <div #map class="map"></div>
      </div>

      <div class="side">
        <form class="add" (ngSubmit)="add()">
          <input name="newName" [(ngModel)]="newName" placeholder="Emri i qytetit, p.sh. Berat" maxlength="80"
                 [disabled]="editingId() !== null" />
          <button type="submit" class="btn primary"
                  [disabled]="saving() || editingId() !== null || !newName().trim()">Shto</button>
        </form>
        @if (pending() && editingId() === null) {
          <div class="picked">
            Pika: {{ pending()!.lat }}, {{ pending()!.lng }}
            <button type="button" class="link" (click)="pending.set(null)">Hiq</button>
          </div>
        }

        <div class="card list">
          @if (loading()) {
            <p class="muted pad">Duke ngarkuar...</p>
          }
          @for (l of locations(); track l.id) {
            <div class="row" [class.inactive]="!l.active" [class.editing]="editingId() === l.id">
              @if (editingId() === l.id) {
                <input class="edit" [(ngModel)]="editName" maxlength="80"
                       (keydown.enter)="saveEdit(l)" (keydown.escape)="cancelEdit()" />
                <div class="actions">
                  <button class="btn" (click)="saveEdit(l)" [disabled]="saving()">Ruaj</button>
                  <button class="btn ghost" (click)="cancelEdit()">Anulo</button>
                </div>
              } @else {
                <button type="button" class="name" (click)="focus(l)">
                  <span class="dot" [class.on]="l.active"></span>
                  {{ l.name }}
                  @if (l.latitude === null) {
                    <small class="nopoint">pa pikë</small>
                  }
                </button>
                <div class="actions">
                  <button class="btn ghost" (click)="startEdit(l)">Ndrysho</button>
                  <button class="btn ghost" (click)="toggle(l)" [disabled]="saving()">
                    {{ l.active ? 'Çaktivizo' : 'Aktivizo' }}
                  </button>
                  <button class="btn ghost danger" (click)="remove(l)" [disabled]="saving()">Fshi</button>
                </div>
              }
            </div>
          } @empty {
            @if (!loading()) {
              <p class="muted pad">Nuk ka lokacione.</p>
            }
          }
        </div>
      </div>
    </div>
  `,
  styles: `
    .head { margin-bottom: 20px; }
    h1 { margin: 0 0 4px; font-size: 28px; color: #18202e; }
    .muted { color: #6b7280; margin: 0; }
    .pad { padding: 16px; }
    .alert { background: #fef2f2; color: #b91c1c; padding: 10px 12px; border-radius: 8px; margin-bottom: 16px; font-size: 14px; }

    .layout { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(320px, 1fr); gap: 20px; align-items: start; }
    .card { background: #fff; border: 1px solid #e7e5e4; border-radius: 10px; overflow: hidden; }
    .map-card { position: sticky; top: 20px; }
    .map-hint { padding: 10px 14px; font-size: 14px; color: #374151; border-bottom: 1px solid #e7e5e4; background: #fafaf9; }
    .map { height: 560px; cursor: crosshair; }

    .add { display: flex; gap: 10px; margin-bottom: 8px; }
    input { flex: 1; min-width: 0; padding: 9px 12px; font-size: 15px; border: 1px solid #d6d3d1; border-radius: 8px; outline: none; background: #fff; }
    input:focus { border-color: #18202e; box-shadow: 0 0 0 3px rgba(24, 32, 46, .1); }
    input:disabled { background: #f5f5f4; }
    .picked { font-size: 13px; color: #1d4ed8; margin-bottom: 8px; }
    .link { border: 0; background: none; color: #6b7280; text-decoration: underline; cursor: pointer; font-size: 13px; margin-left: 6px; }

    .list { margin-top: 12px; }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; border-bottom: 1px solid #f0efed; }
    .row:last-child { border-bottom: 0; }
    .row.editing { background: #eff6ff; }
    .row.inactive .name { color: #9ca3af; }
    .name { display: flex; align-items: center; gap: 8px; border: 0; background: none; font-size: 15px; color: #18202e; cursor: pointer; padding: 4px 0; text-align: left; }
    .name:hover { text-decoration: underline; }
    .dot { width: 9px; height: 9px; border-radius: 50%; background: #9ca3af; flex-shrink: 0; }
    .dot.on { background: #047857; }
    .nopoint { color: #b45309; font-size: 12px; }
    .edit { padding: 6px 10px; }
    .actions { display: flex; gap: 4px; flex-shrink: 0; }

    .btn { padding: 6px 10px; font-size: 13px; border-radius: 6px; border: 1px solid #18202e; background: #18202e; color: #fff; cursor: pointer; }
    .btn.primary { padding: 9px 18px; font-size: 14px; font-weight: 600; }
    .btn.ghost { background: transparent; color: #374151; border-color: #e5e7eb; }
    .btn.ghost:hover { background: #f5f5f4; }
    .btn.danger { color: #b91c1c; }
    .btn:disabled { opacity: .5; cursor: default; }

    @media (max-width: 1000px) {
      .layout { grid-template-columns: 1fr; }
      .map-card { position: static; }
      .map { height: 400px; }
    }
  `,
})
export class LocationsPage {
  private api = inject(AdminLocationService);
  private mapEl = viewChild.required<ElementRef<HTMLDivElement>>('map');

  private map?: L.Map;
  private markers = L.layerGroup();

  locations = signal<LocationItem[]>([]);
  loading = signal(true);
  saving = signal(false);
  error = signal<string | null>(null);

  newName = signal('');
  editingId = signal<number | null>(null);
  editName = signal('');
  pending = signal<Point | null>(null);

  constructor() {
    this.load();
    afterNextRender(() => this.initMap());
    effect(() => this.draw());
    inject(DestroyRef).onDestroy(() => this.map?.remove());
  }

  nameOf(id: number): string {
    return this.locations().find((l) => l.id === id)?.name ?? '';
  }

  load(): void {
    this.loading.set(true);
    this.api.list().subscribe({
      next: (list) => {
        this.locations.set(sortByName(list));
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(errorText(e));
        this.loading.set(false);
      },
    });
  }

  add(): void {
    const name = this.newName().trim();
    if (!name) return;
    const p = this.pending();
    this.run(
      this.api.create({ name, latitude: p?.lat ?? null, longitude: p?.lng ?? null }),
      (created) => {
        this.locations.update((list) => sortByName([...list, created]));
        this.newName.set('');
        this.pending.set(null);
      },
    );
  }

  focus(l: LocationItem): void {
    if (l.latitude !== null && l.longitude !== null) {
      this.map?.flyTo([l.latitude, l.longitude], 11, { duration: 0.6 });
    }
  }

  startEdit(l: LocationItem): void {
    this.editingId.set(l.id);
    this.editName.set(l.name);
    this.pending.set(l.latitude !== null && l.longitude !== null ? { lat: l.latitude, lng: l.longitude } : null);
    this.focus(l);
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.pending.set(null);
  }

  saveEdit(l: LocationItem): void {
    const name = this.editName().trim();
    if (!name) return;
    const p = this.pending();
    this.run(
      this.api.update(l.id, { name, active: l.active, latitude: p?.lat ?? null, longitude: p?.lng ?? null }),
      (updated) => {
        this.replace(updated);
        this.editingId.set(null);
        this.pending.set(null);
      },
    );
  }

  toggle(l: LocationItem): void {
    this.run(
      this.api.update(l.id, { name: l.name, active: !l.active, latitude: l.latitude, longitude: l.longitude }),
      (updated) => this.replace(updated),
    );
  }

  remove(l: LocationItem): void {
    if (!confirm(`Të fshihet "${l.name}"?`)) return;
    this.run(this.api.delete(l.id), () => this.locations.update((list) => list.filter((x) => x.id !== l.id)));
  }

  private initMap(): void {
    this.map = L.map(this.mapEl().nativeElement, { center: ALBANIA, zoom: 7 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap',
    }).addTo(this.map);
    this.markers.addTo(this.map);
    this.map.on('click', (e: L.LeafletMouseEvent) =>
      this.pending.set({ lat: round(e.latlng.lat), lng: round(e.latlng.lng) }),
    );
    this.draw();
  }

  private draw(): void {
    const list = this.locations();
    const editing = this.editingId();
    const p = this.pending();
    if (!this.map) return;

    this.markers.clearLayers();
    for (const l of list) {
      if (l.latitude === null || l.longitude === null || l.id === editing) continue;
      L.circleMarker([l.latitude, l.longitude], {
        radius: 8,
        color: '#fff',
        weight: 2,
        fillColor: l.active ? '#047857' : '#9ca3af',
        fillOpacity: 1,
      })
        .bindTooltip(l.name, { direction: 'top', offset: [0, -6] })
        .on('click', (e: L.LeafletMouseEvent) => {
          L.DomEvent.stopPropagation(e);
          this.startEdit(l);
        })
        .addTo(this.markers);
    }
    if (p) {
      L.circleMarker([p.lat, p.lng], { radius: 10, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 })
        .addTo(this.markers);
    }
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
        this.error.set(errorText(e));
        this.saving.set(false);
      },
    });
  }

  private replace(updated: LocationItem): void {
    this.locations.update((list) => sortByName(list.map((x) => (x.id === updated.id ? updated : x))));
  }
}
