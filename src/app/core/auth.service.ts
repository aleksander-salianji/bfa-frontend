import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { map, switchMap, tap } from 'rxjs/operators';

import { API_URL } from './api.config';
import { AuthResponse, LoginRequest, Role, ROLE_LABELS, User } from './auth.models';

const TOKEN_KEY = 'bfa.token';
const USER_KEY = 'bfa.user';
const MAX_TIMEOUT = 2_147_483_647; // kufiri i setTimeout (~24 ditë)
const PANEL_ROLES: Role[] = ['SUPER_ADMIN', 'MANAGER', 'OPERATOR'];

// localStorage mund të mos jetë i disponueshëm (p.sh. dritare private)
function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // injoro
  }
}

function isPanelUser(user: User | null | undefined): user is User {
  return !!user && PANEL_ROLES.includes(user.role);
}

// Koha e skadimit të JWT-së në ms, ose null
function tokenExpiry(token: string): number | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload));
    return typeof exp === 'number' ? exp * 1000 : null;
  } catch {
    return null;
  }
}

function isTokenValid(token: string | null): token is string {
  if (!token) return false;
  const exp = tokenExpiry(token);
  return exp === null || exp > Date.now();
}

function readUser(): User | null {
  const raw = readStorage(USER_KEY);
  if (!raw) return null;
  try {
    const user = JSON.parse(raw) as User;
    return isPanelUser(user) ? user : null;
  } catch {
    return null;
  }
}

function readSession(): User | null {
  return isTokenValid(readStorage(TOKEN_KEY)) ? readUser() : null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly _user = signal<User | null>(readSession());
  private expiryTimer: ReturnType<typeof setTimeout> | null = null;

  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);
  readonly role = computed<Role | null>(() => this._user()?.role ?? null);
  readonly isSuperAdmin = computed(() => this.role() === 'SUPER_ADMIN');
  readonly isManager = computed(() => this.role() === 'MANAGER');
  readonly isOperator = computed(() => this.role() === 'OPERATOR');

  readonly roleLabel = computed(() => {
    const r = this.role();
    return r ? ROLE_LABELS[r] : '';
  });

  readonly displayName = computed(() => {
    const u = this._user();
    return u ? [u.firstName, u.lastName].filter(Boolean).join(' ') : '';
  });

  // Të gjitha rolet hyjnë në të njëjtin panel; menuja ndryshon sipas rolit
  readonly panelUrl = computed(() => '/admin');

  constructor() {
    if (this._user()) {
      this.scheduleExpiry();
    } else if (readStorage(TOKEN_KEY) || readStorage(USER_KEY)) {
      this.clearStorage(); // token i skaduar ose i pavlefshëm
    }

    // Login/logout në një tab tjetër → sinkronizo
    try {
      window.addEventListener('storage', (e) => {
        if (e.key === TOKEN_KEY || e.key === USER_KEY || e.key === null) {
          this._user.set(readSession());
          if (this._user()) this.scheduleExpiry();
          else this.clearTimer();
        }
      });
    } catch {
      // pa window (SSR)
    }
  }

  get token(): string | null {
    const t = readStorage(TOKEN_KEY);
    return isTokenValid(t) ? t : null;
  }

  hasRole(...roles: Role[]): boolean {
    const r = this.role();
    return r !== null && roles.includes(r);
  }

  login(request: LoginRequest): Observable<User> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, request).pipe(
      switchMap((res) =>
        isPanelUser(res.user) ? of(res) : throwError(() => new Error('NOT_PANEL_USER')),
      ),
      tap((res) => this.startSession(res)),
      map((res) => res.user),
    );
  }

  // Thirret kur hapet aplikacioni: merr të dhënat e fundit nga serveri
  refreshCurrentUser(): void {
    if (!this.token) return;
    this.http.get<User>(`${API_URL}/auth/me`).subscribe({
      next: (user) => (isPanelUser(user) ? this.setUser(user) : this.logout()),
      error: () => {
        // 401/403 trajtohen nga interceptor-i
      },
    });
  }

  logout(redirect = true): void {
    this.clearStorage();
    this.clearTimer();
    this._user.set(null);
    if (redirect) this.router.navigateByUrl('/hyr');
  }

  private startSession(res: AuthResponse): void {
    writeStorage(TOKEN_KEY, res.token);
    this.setUser(res.user);
    this.scheduleExpiry();
  }

  private setUser(user: User): void {
    writeStorage(USER_KEY, JSON.stringify(user));
    this._user.set(user);
  }

  private clearStorage(): void {
    writeStorage(TOKEN_KEY, null);
    writeStorage(USER_KEY, null);
  }

  // Logout automatik kur skadon token-i
  private scheduleExpiry(): void {
    this.clearTimer();
    const t = readStorage(TOKEN_KEY);
    const exp = t ? tokenExpiry(t) : null;
    if (exp === null) return;
    const ms = exp - Date.now();
    this.expiryTimer = setTimeout(
      () => {
        if (Date.now() >= exp) {
          this.logout(false);
          this.router.navigate(['/hyr'], { queryParams: { skaduar: 1 } });
        } else {
          this.scheduleExpiry();
        }
      },
      Math.min(Math.max(ms, 0), MAX_TIMEOUT),
    );
  }

  private clearTimer(): void {
    if (this.expiryTimer) clearTimeout(this.expiryTimer);
    this.expiryTimer = null;
  }
}
