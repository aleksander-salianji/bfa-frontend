import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { Role } from '../core/auth.models';
import { AuthService } from '../core/auth.service';

interface MenuItem {
  label: string;
  roles: Role[];
  link?: string;
  exact?: boolean;
}

interface MenuSection {
  title?: string;
  items: MenuItem[];
}

const ALL: Role[] = ['SUPER_ADMIN', 'MANAGER', 'OPERATOR'];

const MENU: MenuSection[] = [
  {
    items: [
      { label: 'Dashboard', link: '/admin', exact: true, roles: ALL },
      { label: 'Kompanitë', link: '/admin/kompanite', roles: ['SUPER_ADMIN'] },
      { label: 'Lokacionet', link: '/admin/lokacionet', roles: ['SUPER_ADMIN'] },
      { label: 'Çmimet', roles: ['SUPER_ADMIN'] },
      { label: 'Log', roles: ['SUPER_ADMIN'] },
      { label: 'Settings', roles: ['SUPER_ADMIN'] },
    ],
  },
  {
    title: 'Biznesi',
    items: [
      { label: 'Dyqanet', roles: ['MANAGER'] },
      { label: 'Stafi', roles: ['MANAGER'] },
    ],
  },
  {
    title: 'Shitjet',
    items: [
      { label: 'Produktet', roles: ['MANAGER', 'OPERATOR'] },
      { label: 'Porositë', roles: ['MANAGER', 'OPERATOR'] },
      { label: 'Klientët', roles: ['MANAGER'] },
    ],
  },
];

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="admin">
      <aside class="sidebar">
        <a routerLink="/admin" class="brand">BFA <span>Paneli</span></a>

        <nav>
          @for (section of sections(); track $index) {
            @if (section.title) {
              <div class="section">{{ section.title }}</div>
            }
            @for (item of section.items; track item.label + $index) {
              @if (item.link) {
                <a
                  [routerLink]="item.link"
                  routerLinkActive="active"
                  [routerLinkActiveOptions]="{ exact: !!item.exact }"
                  >{{ item.label }}</a
                >
              } @else {
                <span class="soon">{{ item.label }} <small>së shpejti</small></span>
              }
            }
          }
        </nav>

        <div class="bottom">
          <a routerLink="/" class="back">Shko te dyqani</a>

          @if (auth.user(); as u) {
            <div class="user">
              <div class="avatar">{{ initials() }}</div>
              <div class="who">
                <div class="name">{{ auth.displayName() }}</div>
                <div class="role">{{ subtitle() }}</div>
              </div>
            </div>
            <button type="button" class="logout" (click)="auth.logout()">Dil</button>
          }
        </div>
      </aside>

      <section class="content"><router-outlet /></section>
    </div>
  `,
  styles: `
    .admin {
      display: grid;
      grid-template-columns: 232px 1fr;
      min-height: 100vh;
    }
    .sidebar {
      background: #18202e;
      color: #c9ced6;
      padding: 22px 14px;
      display: flex;
      flex-direction: column;
      gap: 26px;
      position: sticky;
      top: 0;
      height: 100vh;
      box-sizing: border-box;
    }
    .brand {
      color: #fff;
      font-weight: 700;
      font-size: 18px;
      text-decoration: none;
      padding: 0 10px;
    }
    .brand span {
      font-weight: 400;
      color: #8a93a3;
      margin-left: 4px;
    }
    nav {
      display: flex;
      flex-direction: column;
      gap: 2px;
      overflow-y: auto;
    }
    .section {
      margin: 14px 10px 4px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #6b7486;
    }
    nav a,
    .soon {
      padding: 9px 10px;
      border-radius: 6px;
      color: #c9ced6;
      text-decoration: none;
      font-size: 15px;
    }
    nav a:hover {
      background: #243044;
      color: #fff;
    }
    nav a.active {
      background: #2c3a52;
      color: #fff;
      font-weight: 600;
    }
    .soon {
      opacity: 0.5;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .soon small {
      font-size: 11px;
    }

    .bottom {
      margin-top: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .back {
      color: #8a93a3;
      font-size: 14px;
      text-decoration: none;
      padding: 0 10px;
    }
    .back:hover {
      color: #fff;
    }
    .user {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 10px 0;
      border-top: 1px solid #2a3446;
    }
    .avatar {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: #2c3a52;
      color: #fff;
      display: grid;
      place-items: center;
      font-size: 13px;
      font-weight: 600;
      flex-shrink: 0;
    }
    .who {
      min-width: 0;
    }
    .name {
      color: #fff;
      font-size: 14px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .role {
      color: #8a93a3;
      font-size: 12px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .logout {
      margin: 0 10px;
      padding: 8px;
      border: 1px solid #2f3b50;
      border-radius: 6px;
      background: transparent;
      color: #c9ced6;
      font-size: 14px;
      cursor: pointer;
    }
    .logout:hover {
      background: #243044;
      color: #fff;
    }

    .content {
      padding: 32px 36px;
      min-width: 0;
    }
    @media (max-width: 800px) {
      .admin {
        grid-template-columns: 1fr;
      }
      .sidebar {
        position: static;
        height: auto;
      }
      .content {
        padding: 24px 16px;
      }
    }
  `,
})
export class AdminLayout {
  readonly auth = inject(AuthService);

  readonly sections = computed(() =>
    MENU.map((s) => ({ ...s, items: s.items.filter((i) => this.auth.hasRole(...i.roles)) })).filter(
      (s) => s.items.length > 0,
    ),
  );

  readonly initials = computed(() => {
    const u = this.auth.user();
    if (!u) return '';
    return ((u.firstName?.[0] ?? '') + (u.lastName?.[0] ?? '')).toUpperCase();
  });

  readonly subtitle = computed(() => {
    const u = this.auth.user();
    if (!u) return '';
    const extra = u.role === 'MANAGER' ? u.companyName : u.role === 'OPERATOR' ? u.storeName : null;
    return extra ? `${this.auth.roleLabel()} · ${extra}` : this.auth.roleLabel();
  });
}
