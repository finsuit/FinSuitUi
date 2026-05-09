// src/app/features/accounts/chart-of-accounts/chart-of-accounts.component.ts
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AccountService } from '../../../core/services/account.service';
import { ChartOfAccount } from '../../../core/models/chart-of-account.model';

@Component({
  selector: 'app-chart-of-accounts',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDialogModule,
    MatSelectModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatProgressBarModule
  ],
  templateUrl: './chart-of-accounts.component.html',
  styleUrls:   ['./chart-of-accounts.component.scss']
})
export class ChartOfAccountsComponent implements OnInit {
  private svc   = inject(AccountService);
  private fb    = inject(FormBuilder);
  private snack = inject(MatSnackBar);

  loading  = false;
  showForm = false;
  editMode = false;
  editCode = '';

  displayedColumns = [
    'accountCode', 'nature', 'group', 'subgroup',
    'accountHead', 'type', 'amount', 'actions'
  ];

  dataSource = new MatTableDataSource<ChartOfAccount>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort)      sort!: MatSort;

  natures = ['Assets', 'Liabilities', 'Income', 'Expense', 'Equity'];
  types   = ['Dr', 'Cr'];

  groups: Record<string, string[]> = {
    Assets:      ['Current Assets', 'Fixed Assets', 'Other Assets'],
    Liabilities: ['Current Liabilities', 'Long Term Liabilities'],
    Income:      ['Direct Income', 'Indirect Income'],
    Expense:     ['Direct Expense', 'Indirect Expense'],
    Equity:      ['Capital', 'Reserves']
  };

  subgroups: Record<string, string[]> = {
    'Current Assets':        ['Cash', 'Bank', 'Receivables', 'Inventory'],
    'Fixed Assets':          ['Land', 'Building', 'Equipment', 'Vehicles'],
    'Other Assets':          ['Prepaid', 'Deposits'],
    'Current Liabilities':   ['Payables', 'Short Term Loans', 'Accruals'],
    'Long Term Liabilities': ['Long Term Loans', 'Bonds'],
    'Direct Income':         ['Sales', 'Service Income'],
    'Indirect Income':       ['Other Income', 'Interest Income'],
    'Direct Expense':        ['Cost of Goods', 'Wages'],
    'Indirect Expense':      ['Rent', 'Utilities', 'Salaries'],
    'Capital':               ['Owner Capital'],
    'Reserves':              ['Retained Earnings']
  };

  filteredGroups:    string[] = [];
  filteredSubgroups: string[] = [];

  form = this.fb.group({
    accountCode: ['', Validators.required],
    nature:      ['', Validators.required],
    group:       ['', Validators.required],
    subgroup:    ['', Validators.required],
    accountHead: ['', Validators.required],
    type:        [''],
    amount:      [0],
    amount1:     [0]
  });

  ngOnInit() {
    this.load();

    // Nature change → reset group/subgroup
    this.form.get('nature')?.valueChanges.subscribe(n => {
      this.filteredGroups    = n ? this.groups[n] ?? [] : [];
      this.filteredSubgroups = [];
      this.form.patchValue({ group: '', subgroup: '' });
    });

    // Group change → filter subgroups
    this.form.get('group')?.valueChanges.subscribe(g => {
      this.filteredSubgroups = g ? this.subgroups[g] ?? [] : [];
      this.form.patchValue({ subgroup: '' });
    });
  }

  // ── Load all accounts ───────────────────────────────────────
  load() {
    this.loading = true;
    this.svc.getChartOfAccounts().subscribe({
      next: data => {
        this.dataSource.data      = data;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort      = this.sort;
        this.loading              = false;
      },
      error: () => {
        this.notify('Failed to load accounts', 'error');
        this.loading = false;
      }
    });
  }

  // ── Filter table ────────────────────────────────────────────
  applyFilter(event: Event) {
    const val = (event.target as HTMLInputElement).value;
    this.dataSource.filter = val.trim().toLowerCase();
  }

  // ── Open new form ───────────────────────────────────────────
  openNew() {
    this.editMode          = false;
    this.editCode          = '';
    this.filteredGroups    = [];
    this.filteredSubgroups = [];
    this.form.reset({ amount: 0, amount1: 0 });
    this.showForm = true;
  }

  // ── Open edit form ──────────────────────────────────────────
  openEdit(row: ChartOfAccount) {
    this.editMode          = true;
    this.editCode          = row.accountCode;
    this.filteredGroups    = this.groups[row.nature]   ?? [];
    this.filteredSubgroups = this.subgroups[row.group] ?? [];
    this.form.patchValue(row);
    this.showForm = true;
  }

  // ── Save (create or update) ─────────────────────────────────
  save() {
    if (this.form.invalid) return;

    const raw = this.form.value;
    const dto: ChartOfAccount = {
      accountCode: raw.accountCode ?? '',
      nature:      raw.nature      ?? '',
      group:       raw.group       ?? '',
      subgroup:    raw.subgroup    ?? '',
      accountHead: raw.accountHead ?? '',
      type:        raw.type        ?? '',
      amount:      raw.amount      ?? 0,
      amount1:     raw.amount1     ?? 0
    };

    const req = this.editMode
      ? this.svc.update(this.editCode, dto)
      : this.svc.create(dto);

    req.subscribe({
      next: () => {
        this.notify(
          this.editMode ? 'Account updated' : 'Account created',
          'success'
        );
        this.showForm = false;
        this.load();
      },
      error: () => this.notify('Save failed', 'error')
    });
  }

  // ── Delete ──────────────────────────────────────────────────
  delete(row: ChartOfAccount) {
    if (!confirm(`Delete account "${row.accountHead}"?`)) return;
    this.svc.delete(row.accountCode).subscribe({
      next: () => {
        this.notify('Account deleted', 'success');
        this.load();
      },
      error: () => this.notify('Delete failed', 'error')
    });
  }

  // ── Cancel form ─────────────────────────────────────────────
  cancel() {
    this.showForm = false;
    this.form.reset();
  }

  // ── Snackbar helper ─────────────────────────────────────────
  private notify(msg: string, type: 'success' | 'error') {
    this.snack.open(msg, 'Close', {
      duration:           3000,
      horizontalPosition: 'right',
      verticalPosition:   'top',
      panelClass: type === 'success'
        ? ['snack-success']
        : ['snack-error']
    });
  }
}