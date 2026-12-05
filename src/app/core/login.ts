import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from './auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="login-page">
      <div class="login-card">
        <div class="brand">BFA <span>Paneli</span></div>
        <h1>Hyr në panel</h1>
        <p class="muted">Për bizneset partnere dhe stafin e tyre.</p>

        @if (expired) {
          <div class="alert info">Sesioni skadoi. Hyr përsëri.</div>
        } @else if (returnUrl) {
          <div class="alert info">Duhet të hysh për të vazhduar.</div>
        }
        @if (error()) {
          <div class="alert error">{{ error() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
          <label class="field">
            <span>Email</span>
            <input type="email" formControlName="email" autocomplete="email"
                   [class.invalid]="isInvalid('email')">
            @if (isInvalid('email')) {
              <small>Shkruaj një email të vlefshëm.</small>
            }
          </label>

          <label class="field">
            <span>Fjalëkalimi</span>
            <div class="pass">
              <input [type]="showPassword() ? 'text' : 'password'" formControlName="password"
                     autocomplete="current-password" [class.invalid]="isInvalid('password')">
              <button type="button" class="toggle" (click)="showPassword.set(!showPassword())">
                {{ showPassword() ? 'Fshih' : 'Shfaq' }}
              </button>
            </div>
            @if (isInvalid('password')) {
              <small>Shkruaj fjalëkalimin.</small>
            }
          </label>

          <button type="submit" class="submit" [disabled]="loading()">
            {{ loading() ? 'Duke hyrë...' : 'Hyr' }}
          </button>
        </form>

        <a routerLink="/" class="back">← Kthehu te dyqani</a>
      </div>
    </div>
  `,
  styles: `
    .login-page { min-height: 100vh; display: grid; place-items: center; background: #f5f5f4; padding: 24px; }
    .login-card { width: 100%; max-width: 400px; background: #fff; border: 1px solid #e7e5e4;
                  border-radius: 12px; padding: 32px; box-shadow: 0 4px 24px rgba(0,0,0,.05); }
    .brand { font-weight: 700; font-size: 18px; color: #1c2541; margin-bottom: 24px; }
    .brand span { font-weight: 400; color: #78716c; }
    h1 { margin: 0 0 4px; font-size: 24px; color: #1c1917; }
    .muted { margin: 0 0 20px; color: #78716c; font-size: 14px; }
    .alert { padding: 10px 12px; border-radius: 8px; font-size: 14px; margin-bottom: 16px; }
    .alert.info { background: #eff6ff; color: #1e40af; }
    .alert.error { background: #fef2f2; color: #b91c1c; }
    .field { display: block; margin-bottom: 16px; }
    .field > span { display: block; font-size: 14px; font-weight: 600; margin-bottom: 6px; color: #292524; }
    input { width: 100%; box-sizing: border-box; padding: 10px 12px; font-size: 15px;
            border: 1px solid #d6d3d1; border-radius: 8px; outline: none; }
    input:focus { border-color: #1c2541; box-shadow: 0 0 0 3px rgba(28,37,65,.12); }
    input.invalid { border-color: #dc2626; }
    small { color: #dc2626; font-size: 13px; }
    .pass { position: relative; }
    .pass input { padding-right: 70px; }
    .toggle { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); border: 0;
              background: transparent; color: #57534e; font-size: 13px; cursor: pointer; padding: 6px; }
    .submit { width: 100%; padding: 12px; border: 0; border-radius: 8px; background: #1c2541;
              color: #fff; font-size: 15px; font-weight: 600; cursor: pointer; margin-top: 4px; }
    .submit:disabled { opacity: .6; cursor: default; }
    .back { display: inline-block; margin-top: 20px; color: #57534e; font-size: 14px; text-decoration: none; }
    .back:hover { text-decoration: underline; }
  `
})
export class LoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly expired = this.route.snapshot.queryParamMap.has('skaduar');
  readonly returnUrl = this.route.snapshot.queryParamMap.get('kthehu');

  loading = signal(false);
  error = signal<string | null>(null);
  showPassword = signal(false);

  form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] })
  });

  isInvalid(name: 'email' | 'password'): boolean {
    const c = this.form.controls[name];
    return c.invalid && c.touched;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set(null);

    const { email, password } = this.form.getRawValue();
    this.auth.login({ email: email.trim(), password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl(this.safeReturnUrl() ?? this.auth.panelUrl());
      },
      error: err => {
        this.loading.set(false);
        this.form.controls.password.reset();
        this.error.set(this.messageFor(err));
      }
    });
  }

  private messageFor(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) return 'Nuk u lidhëm me serverin. Kontrollo që backend-i po punon.';
      const msg = err.error?.message;
      if (typeof msg === 'string' && msg) return msg;
      if (err.status === 401) return 'Email ose fjalëkalim i gabuar.';
    }
    return 'Hyrja dështoi. Provo përsëri.';
  }

  // Vetëm adresa brenda aplikacionit, jo vetë login-i
  private safeReturnUrl(): string | null {
    const url = this.returnUrl;
    if (!url || !url.startsWith('/') || url.startsWith('//') || url.startsWith('/\\')) return null;
    if (url.startsWith('/hyr')) return null;
    return url;
  }
}
