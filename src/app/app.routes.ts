import { Routes } from '@angular/router';
import { ShopLayout } from './layouts/shop-layout';
import { Home } from './pages/home/home';
import { authGuard, guestGuard } from './core/auth.guards';

export const routes: Routes = [
  { path: '', component: ShopLayout, children: [{ path: '', component: Home }] },

  {
    path: 'hyr',
    canActivate: [guestGuard],
    loadComponent: () => import('./core/login').then((m) => m.LoginPage),
  },

  {
    path: 'admin',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadComponent: () => import('./admin/admin-layout').then((m) => m.AdminLayout),
    children: [
      {
        path: '',
        loadComponent: () => import('./admin/dashboard/dashboard').then((m) => m.Dashboard),
      },

      {
        path: 'kompanite',
        data: { roles: ['SUPER_ADMIN'] },
        loadComponent: () => import('./admin/companies/companies').then((m) => m.CompaniesPage),
      },
      {
        path: 'kompanite/:id',
        data: { roles: ['SUPER_ADMIN'] },
        loadComponent: () =>
          import('./admin/companies/company-detail').then((m) => m.CompanyDetailPage),
      },
      {
        path: 'lokacionet',
        data: { roles: ['SUPER_ADMIN'] },
        loadComponent: () => import('./admin/locations/locations').then((m) => m.LocationsPage),
      },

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
