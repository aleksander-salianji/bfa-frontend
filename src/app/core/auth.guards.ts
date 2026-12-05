import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Role } from './auth.models';
import { AuthService } from './auth.service';

// Përdorimi te routes:
//   { path: 'admin', canActivate: [authGuard], canActivateChild: [authGuard], ... }
//   { path: 'kompanite', data: { roles: ['SUPER_ADMIN'] }, ... }
export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/hyr'], { queryParams: { kthehu: state.url } });
  }

  const roles = route.data?.['roles'] as Role[] | undefined;
  if (roles && !auth.hasRole(...roles)) {
    return router.parseUrl(auth.panelUrl());
  }
  return true;
};

// /hyr nuk hapet kur je i loguar
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isLoggedIn() ? inject(Router).parseUrl(auth.panelUrl()) : true;
};
