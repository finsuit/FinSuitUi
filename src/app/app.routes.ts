// app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component')
        .then(m => m.LoginComponent)
  },
  {
    path: '',
    loadComponent: () =>
      import('./shared/components/layout/layout.component')
        .then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'accounts',
        loadChildren: () =>
          import('./features/accounts/accounts.routes')
            .then(m => m.accountsRoutes)
      },
      {
        path: 'vouchers',
        loadChildren: () =>
          import('./features/vouchers/vouchers.routes')
            .then(m => m.vouchersRoutes)
      },
      {
        path: 'reports',
        loadChildren: () =>
          import('./features/reports/reports.routes')
            .then(m => m.reportsRoutes)
      },
      { path: '', redirectTo: 'accounts', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'login' }
];