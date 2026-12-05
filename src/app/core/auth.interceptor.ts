import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { API_URL } from './api.config';
import { AuthService } from './auth.service';

const LOGIN_PATH = '/hyr';

function isApiUrl(url: string): boolean {
  return url === API_URL || url.startsWith(API_URL.replace(/\/$/, '') + '/');
}

function isLoginUrl(url: string): boolean {
  return url.split('?')[0].endsWith('/auth/login');
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const isApi = isApiUrl(req.url);
  const token = isApi ? auth.token : null;

  const request = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(request).pipe(
    catchError((err: unknown) => {
      if (!(err instanceof HttpErrorResponse) || !isApi || isLoginUrl(req.url)) {
        return throwError(() => err);
      }

      if (err.status === 401 && auth.isLoggedIn()) {
        const kthehu = router.url;
        auth.logout(false);
        if (!kthehu.startsWith(LOGIN_PATH)) {
          router.navigate([LOGIN_PATH], { queryParams: { skaduar: 1, kthehu } });
        }
      }

      if (err.status === 403 && auth.isLoggedIn()) {
        router.navigateByUrl(auth.panelUrl());
      }

      return throwError(() => err);
    }),
  );
};
