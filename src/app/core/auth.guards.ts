import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Role } from './auth.models';
import { AuthService } from './auth.service';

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

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isLoggedIn() ? inject(Router).parseUrl(auth.panelUrl()) : true;
};
