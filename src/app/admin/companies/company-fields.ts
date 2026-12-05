import { Component, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { Company, CompanyRequest } from '../../core/admin-company.service';

export function buildCompanyForm() {
  return new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(120)],
    }),
    nipt: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(20)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.email] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(20)] }),
    commissionPercent: new FormControl<number>(10, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0), Validators.max(100)],
    }),
    logoUrl: new FormControl('', { nonNullable: true }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
  });
}

export type CompanyForm = ReturnType<typeof buildCompanyForm>;

export function companyFormValue(c: Company) {
  return {
    name: c.name,
    nipt: c.nipt ?? '',
    email: c.email ?? '',
    phone: c.phone ?? '',
    commissionPercent: c.commissionPercent,
    logoUrl: c.logoUrl ?? '',
    description: c.description ?? '',
  };
}

export function toCompanyRequest(form: CompanyForm): CompanyRequest {
  const v = form.getRawValue();
  return {
    name: v.name.trim(),
    nipt: v.nipt.trim() || null,
    email: v.email.trim() || null,
    phone: v.phone.trim() || null,
    commissionPercent: Number(v.commissionPercent),
    logoUrl: v.logoUrl.trim() || null,
    description: v.description.trim() || null,
  };
}

@Component({
  selector: 'app-company-fields',
  imports: [ReactiveFormsModule],
  template: `
    <div class="grid" [formGroup]="form()">
      <label class="field wide">
        <span>Emri i kompanisë *</span>
        <input formControlName="name" maxlength="120" [class.invalid]="bad('name')" />
        @if (bad('name')) {
          <small>Emri është i detyrueshëm.</small>
        }
      </label>

      <label class="field">
        <span>NIPT</span>
        <input formControlName="nipt" maxlength="20" />
      </label>

      <label class="field">
        <span>Komisioni (%) *</span>
        <input
          type="number"
          formControlName="commissionPercent"
          min="0"
          max="100"
          step="0.5"
          [class.invalid]="bad('commissionPercent')"
        />
        @if (bad('commissionPercent')) {
          <small>Vendos një vlerë nga 0 deri në 100.</small>
        }
      </label>

      <label class="field">
        <span>Email</span>
        <input type="email" formControlName="email" [class.invalid]="bad('email')" />
        @if (bad('email')) {
          <small>Email jo i vlefshëm.</small>
        }
      </label>

      <label class="field">
        <span>Telefoni</span>
        <input formControlName="phone" maxlength="20" />
      </label>

      <label class="field wide">
        <span>Logo (URL)</span>
        <input formControlName="logoUrl" placeholder="https://..." />
      </label>

      <label class="field wide">
        <span>Përshkrimi</span>
        <textarea formControlName="description" rows="3" maxlength="1000"></textarea>
      </label>
    </div>
  `,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px 16px;
    }
    .wide {
      grid-column: 1 / -1;
    }
    .field span {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: #374151;
      margin-bottom: 5px;
    }
    input,
    textarea {
      width: 100%;
      box-sizing: border-box;
      padding: 9px 12px;
      font-size: 15px;
      font-family: inherit;
      border: 1px solid #d6d3d1;
      border-radius: 8px;
      outline: none;
      background: #fff;
    }
    input:focus,
    textarea:focus {
      border-color: #18202e;
      box-shadow: 0 0 0 3px rgba(24, 32, 46, 0.1);
    }
    .invalid {
      border-color: #dc2626;
    }
    small {
      color: #dc2626;
      font-size: 12px;
    }
    @media (max-width: 700px) {
      .grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class CompanyFields {
  form = input.required<CompanyForm>();

  bad(name: keyof CompanyForm['controls']): boolean {
    const c = this.form().controls[name];
    return c.invalid && c.touched;
  }
}
