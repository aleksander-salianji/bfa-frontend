import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AdminProductService, ProductInput } from '../../core/admin-product.service';
import { CATEGORIES, GENDERS } from '../../core/catalog';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.html',
  styleUrl: './product-form.scss',
})
export class ProductForm {
  private fb = inject(FormBuilder);
  private service = inject(AdminProductService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly categories = CATEGORIES;
  readonly genders = GENDERS;
  readonly isNew = this.route.snapshot.paramMap.get('id') === 'i-ri';
  readonly id = this.isNew ? null : Number(this.route.snapshot.paramMap.get('id'));

  loading = signal(!this.isNew);
  saving = signal(false);
  submitted = signal(false);
  serverError = signal<string | null>(null);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    description: [''],
    category: ['fustane', Validators.required],
    gender: ['femra', Validators.required],
    colorName: [''],
    colorHex: ['#1F5F8B', Validators.pattern(/^#[0-9A-Fa-f]{6}$/)],
    material: [''],
    price: [null as number | null, [Validators.required, Validators.min(1)]],
    oldPrice: [null as number | null, Validators.min(1)],
    imageUrl: [''],
    featured: [false],
    active: [true],
  });

  constructor() {
    if (!this.isNew) {
      this.service.get(this.id!).subscribe({
        next: (p) => { this.form.patchValue(p); this.loading.set(false); },
        error: () => { this.serverError.set('Produkti nuk u gjet.'); this.loading.set(false); },
      });
    }
  }

  err(name: string): string | null {
    const c = this.form.get(name);
    if (!c || !c.invalid || !(c.touched || this.submitted())) return null;
    const e = c.errors ?? {};
    if (e['server']) return e['server'];
    if (e['required']) return 'Kjo fushë është e detyrueshme.';
    if (e['min']) return 'Vlera duhet të jetë të paktën 1.';
    if (e['maxlength']) return `Shumë e gjatë (deri në ${e['maxlength'].requiredLength} karaktere).`;
    if (e['pattern']) return 'Shkruaje si #1A2B3C.';
    return 'Vlerë e pavlefshme.';
  }

  save() {
    this.submitted.set(true);
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const v = this.form.getRawValue();
    const body: ProductInput = {
      name: (v.name ?? '').trim(),
      description: v.description ?? '',
      category: v.category ?? 'fustane',
      gender: v.gender ?? 'femra',
      colorName: v.colorName ?? '',
      colorHex: v.colorHex ?? '#888888',
      material: v.material ?? '',
      price: Number(v.price),
      oldPrice: v.oldPrice ? Number(v.oldPrice) : null,
      imageUrl: v.imageUrl?.trim() || null,
      featured: !!v.featured,
      active: !!v.active,
    };

    this.saving.set(true);
    this.serverError.set(null);
    const request = this.isNew ? this.service.create(body) : this.service.update(this.id!, body);
    request.subscribe({
      next: () => this.router.navigate(['/admin/produktet']),
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        const details = err.error?.details as Record<string, string> | undefined;
        if (details) {
          for (const [field, message] of Object.entries(details)) this.form.get(field)?.setErrors({ server: message });
        }
        this.serverError.set(err.error?.error ?? 'Ruajtja dështoi. Kontrollo që backend-i po punon.');
      },
    });
  }
}