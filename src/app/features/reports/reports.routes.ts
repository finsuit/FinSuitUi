// src/app/features/reports/reports.routes.ts
import { Routes } from '@angular/router';

export const reportsRoutes: Routes = [
  {
    path: 'trial-balance',
    loadComponent: () =>
      import('./trial-balance/trial-balance.component')
        .then(m => m.TrialBalanceComponent)
  },
  {
    path: 'ledger',
    loadComponent: () =>
      import('./ledger/ledger.component')
        .then(m => m.LedgerComponent)
  },
  {
    path: '',
    redirectTo: 'trial-balance',
    pathMatch: 'full'
  }
];