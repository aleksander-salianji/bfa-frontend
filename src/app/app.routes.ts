import { Routes } from '@angular/router';
import { ShopLayout } from './layouts/shop-layout';
import { Home } from './pages/home/home';
import { authGuard, guestGuard } from './core/auth.guards';

export const routes: Routes = [
  { path: '', component: ShopLayout, children: [{ path: '', component: Home }] },

  // Hyrja në panel (nuk hapet kur je i loguar)
  {
    path: 'hyr',
    canActivate: [guestGuard],
    loadComponent: () => import('./core/login').then((m) => m.LoginPage),
  },

  // Paneli: vetëm me login. Çdo faqe mund të ketë data: { roles: [...] }
  {
    path: 'admin',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadComponent: () => import('./admin/admin-layout').then((m) => m.AdminLayout),
    children: [
      // Përmbledhja: të gjitha rolet
      {
        path: '',
        loadComponent: () => import('./admin/dashboard/dashboard').then((m) => m.Dashboard),
      },

      // Produktet: tani vetëm superadmini (API /api/admin/products është vetëm për të)
      {
        path: 'produktet',
        data: { roles: ['SUPER_ADMIN'] },
        loadComponent: () => import('./admin/product-list/product-list').then((m) => m.ProductList),
      },
      {
        path: 'produktet/:id',
        data: { roles: ['SUPER_ADMIN'] },
        loadComponent: () => import('./admin/product-form/product-form').then((m) => m.ProductForm),
      },
    ],
  },

  { path: '**', redirectTo: '' },
];
