import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminProductService, AdminStats } from '../../core/admin-product.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private service = inject(AdminProductService);
  stats = signal<AdminStats | null>(null);
  error = signal(false);

  constructor() {
    this.service.stats().subscribe({
      next: (s) => this.stats.set(s),
      error: () => this.error.set(true),
    });
  }
}