import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminProductService } from '../../core/admin-product.service';
import { Product } from '../../core/product.model';
import { CATEGORIES, GENDERS, optionName } from '../../core/catalog';
import { LekPipe } from '../../core/lek.pipe';

@Component({
  selector: 'app-product-list',
  imports: [RouterLink, LekPipe],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
})
export class ProductList {
  private service = inject(AdminProductService);

  products = signal<Product[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  query = signal('');
  deletingId = signal<number | null>(null);

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q ? this.products().filter((p) => p.name.toLowerCase().includes(q)) : this.products();
  });

  constructor() {
    this.service.list().subscribe({
      next: (data) => { this.products.set(data); this.loading.set(false); },
      error: () => { this.error.set('Nuk u lidhëm me serverin. Kontrollo që backend-i po punon te porti 8081.'); this.loading.set(false); },
    });
  }

  categoryName = (id: string) => optionName(CATEGORIES, id);
  genderName = (id: string) => optionName(GENDERS, id);

  remove(p: Product) {
    if (!confirm(`Ta fshij "${p.name}"? Ky veprim nuk kthehet mbrapsht.`)) return;
    this.deletingId.set(p.id);
    this.service.delete(p.id).subscribe({
      next: () => { this.products.update((list) => list.filter((x) => x.id !== p.id)); this.deletingId.set(null); },
      error: () => { alert('Fshirja dështoi. Provo përsëri.'); this.deletingId.set(null); },
    });
  }
}