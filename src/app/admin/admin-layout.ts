import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="admin">
      <aside class="sidebar">
        <a routerLink="/admin" class="brand">BFA <span>Paneli</span></a>
        <nav>
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Përmbledhja</a>
          <a routerLink="/admin/produktet" routerLinkActive="active">Produktet</a>
          <span class="soon">Porositë <small>së shpejti</small></span>
          <span class="soon">Klientët <small>së shpejti</small></span>
        </nav>
        <a routerLink="/" class="back">Shko te dyqani</a>
      </aside>
      <section class="content"><router-outlet /></section>
    </div>
  `,
  styles: `
    .admin { display: grid; grid-template-columns: 232px 1fr; min-height: 100vh; }
    .sidebar { background: #18202e; color: #c9ced6; padding: 22px 14px; display: flex; flex-direction: column; gap: 26px; position: sticky; top: 0; height: 100vh; }
    .brand { color: #fff; font-weight: 700; font-size: 18px; text-decoration: none; padding: 0 10px; }
    .brand span { font-weight: 400; color: #8a93a3; margin-left: 4px; }
    nav { display: flex; flex-direction: column; gap: 2px; }
    nav a, .soon { padding: 9px 10px; border-radius: 6px; color: #c9ced6; text-decoration: none; font-size: 15px; }
    nav a:hover { background: #243044; color: #fff; }
    nav a.active { background: #2c3a52; color: #fff; font-weight: 600; }
    .soon { opacity: .5; display: flex; justify-content: space-between; align-items: center; }
    .soon small { font-size: 11px; }
    .back { margin-top: auto; color: #8a93a3; font-size: 14px; text-decoration: none; padding: 0 10px; }
    .back:hover { color: #fff; }
    .content { padding: 32px 36px; min-width: 0; }
    @media (max-width: 800px) {
      .admin { grid-template-columns: 1fr; }
      .sidebar { position: static; height: auto; }
      .content { padding: 24px 16px; }
    }
  `,
})
export class AdminLayout {}