// src/app/features/accounts/accounts.routes.ts
import { Routes } from '@angular/router';

export const accountsRoutes: Routes = [
  {
    path: 'chart',
    loadComponent: () =>
      import('./chart-of-accounts/chart-of-accounts.component')
        .then(m => m.ChartOfAccountsComponent)
  },
  {
    path: '',
    redirectTo: 'chart',
    pathMatch: 'full'
  }
];