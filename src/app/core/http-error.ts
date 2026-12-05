import { HttpErrorResponse } from '@angular/common/http';

export function errorText(e: unknown, fallback = 'Diçka shkoi keq. Provo përsëri.'): string {
  if (e instanceof HttpErrorResponse) {
    if (e.status === 0) return 'Nuk u lidhëm me serverin.';
    const msg = e.error?.message;
    if (typeof msg === 'string' && msg) return msg;
  }
  return fallback;
}
