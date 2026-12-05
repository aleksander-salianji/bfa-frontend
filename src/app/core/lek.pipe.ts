import { Pipe, PipeTransform } from '@angular/core';

/** 14900 -> "14.900 Lekë" */
@Pipe({ name: 'lek' })
export class LekPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return value == null ? '' : value.toLocaleString('de-DE') + ' Lekë';
  }
}