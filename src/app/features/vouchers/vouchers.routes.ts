// src/app/features/vouchers/vouchers.routes.ts
import { Routes } from '@angular/router';

export const vouchersRoutes: Routes = [
  {
    path: 'bank',
    loadComponent: () =>
      import('./bank-voucher/bank-voucher.component')
        .then(m => m.BankVoucherComponent)
  },
  {
    path: 'pdc',
    loadComponent: () =>
      import('./pdc-voucher/pdc-voucher.component')
        .then(m => m.PdcVoucherComponent)
  },
  {
    path: 'tax',
    loadComponent: () =>
      import('./tax-voucher/tax-voucher.component')
        .then(m => m.TaxVoucherComponent)
  },
  {
    path: '',
    redirectTo: 'bank',
    pathMatch: 'full'
  }
];