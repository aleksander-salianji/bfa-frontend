import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-shop-layout',
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="topbar">
      <a routerLink="/" class="logo">Booking Fashion Albania</a>
      <a routerLink="/admin" class="admin-link">Paneli</a>
    </header>
    <main><router-outlet /></main>
  `,
  styles: `
    .topbar { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid #e2e4e8; background: #fff; }
    .logo { font-weight: 700; font-size: 18px; text-decoration: none; }
    .admin-link { font-size: 14px; color: #6a7280; text-decoration: none; }
    .admin-link:hover { color: #18202e; }
  `,
})
export class ShopLayout {}