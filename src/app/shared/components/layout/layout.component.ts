// src/app/shared/components/layout/layout.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingService } from '../../../core/services/loading.service';

interface NavItem {
  label:     string;
  icon:      string;
  route:     string;
  children?: NavItem[];
}

@Component({
  selector:   'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
    MatProgressBarModule
  ],
  templateUrl: './layout.component.html',
  styleUrls:   ['./layout.component.scss']
})
export class LayoutComponent {
  auth   = inject(AuthService);
  loader = inject(LoadingService);
  router = inject(Router);

  sidenavOpen   = true;
  expandedItem: string | null = 'Accounts';

  navItems: NavItem[] = [
    {
      label: 'Accounts',
      icon:  'account_tree',
      route: '',
      children: [
        {
          label: 'Chart of Accounts',
          icon:  'list_alt',
          route: '/accounts/chart'
        }
      ]
    },
    {
      label: 'Vouchers',
      icon:  'receipt_long',
      route: '',
      children: [
        {
          label: 'Bank Voucher',
          icon:  'account_balance',
          route: '/vouchers/bank'
        },
        {
          label: 'PDC Voucher',
          icon:  'date_range',
          route: '/vouchers/pdc'
        },
        {
          label: 'Tax Voucher',
          icon:  'receipt',
          route: '/vouchers/tax'
        }
      ]
    },
    {
      label: 'Reports',
      icon:  'bar_chart',
      route: '',
      children: [
        {
          label: 'Trial Balance',
          icon:  'balance',
          route: '/reports/trial-balance'
        },
        {
          label: 'Ledger',
          icon:  'menu_book',
          route: '/reports/ledger'
        }
      ]
    }
  ];

  toggleExpand(label: string) {
    this.expandedItem =
      this.expandedItem === label ? null : label;
  }

  logout() {
    this.auth.logout();
  }
}