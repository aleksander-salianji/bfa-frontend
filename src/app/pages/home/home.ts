import { Component, inject, signal } from '@angular/core';
import { ProductService } from '../../core/product.service';
import { Product } from '../../core/product.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private productService = inject(ProductService);

  products = signal<Product[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  constructor() {
    this.productService.getAll().subscribe({
      next: (data) => {
        this.products.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Nuk u lidhëm me serverin. Kontrollo që backend-i po punon te porti 8081.');
        this.loading.set(false);
      },
    });
  }

  price(value: number): string {
    return value.toLocaleString('de-DE') + ' Lekë';
  }
}