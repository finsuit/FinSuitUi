// src/app/features/vouchers/tax-voucher/tax-voucher.component.ts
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
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { VoucherService } from '../../../core/services/voucher.service';
import { AccountService } from '../../../core/services/account.service';
import { AuthService } from '../../../core/services/auth.service';
import { TaxVoucher } from '../../../core/models/voucher.model';
import { ChartOfAccount } from '../../../core/models/chart-of-account.model';

@Component({
  selector: 'app-tax-voucher',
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
    MatSelectModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatProgressBarModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './tax-voucher.component.html',
  styleUrls:   ['./tax-voucher.component.scss']
})
export class TaxVoucherComponent implements OnInit {
  private svc    = inject(VoucherService);
  private accSvc = inject(AccountService);
  private auth   = inject(AuthService);
  private fb     = inject(FormBuilder);
  private snack  = inject(MatSnackBar);

  loading  = false;
  showForm = false;

  accounts:  ChartOfAccount[] = [];
  dataSource = new MatTableDataSource<TaxVoucher>([]);

  displayedColumns = [
    'dnum','date','accountHead','netAmount',
    'vat','amount','trn','invoice','actions'
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort)      sort!: MatSort;

  filterForm = this.fb.group({
    from: [new Date(new Date().getFullYear(), 0, 1)],
    to:   [new Date()]
  });

  form = this.fb.group({
    dnum:        [''],
    accountHead: ['', Validators.required],
    netAmount:   [0,  Validators.required],
    vat:         [5],
    amount:      [{ value: 0, disabled: true }],
    trn:         [''],
    invoice:     [''],
    remarks:     [''],
    date:        [new Date(), Validators.required],
    branch:      [this.auth.branch],
    preparedBy:  [this.auth.employee]
  });

  ngOnInit() {
    this.loadAccounts();
    this.load();

    // Auto-calculate VAT amount when netAmount or vat% changes
    this.form.get('netAmount')?.valueChanges.subscribe(() => this.calcVat());
    this.form.get('vat')?.valueChanges.subscribe(() => this.calcVat());
  }

  calcVat() {
    const net = this.form.get('netAmount')?.value ?? 0;
    const pct = this.form.get('vat')?.value ?? 0;
    const tax = (net * pct) / 100;
    this.form.get('amount')?.setValue(
      parseFloat(tax.toFixed(2)), { emitEvent: false });
  }

  get totalAmount(): number {
    const net = this.form.get('netAmount')?.value ?? 0;
    const tax = this.form.get('amount')?.value    ?? 0;
    return net + tax;
  }

  loadAccounts() {
    this.accSvc.getChartOfAccounts()
      .subscribe(data => this.accounts = data);
  }

  load() {
    const { from, to } = this.filterForm.value;
    this.loading = true;
    this.svc.getTaxVouchers(
      this.auth.branch,
      this.toDateStr(from!),
      this.toDateStr(to!)
    ).subscribe({
      next: data => {
        this.dataSource.data      = data;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort      = this.sort;
        this.loading              = false;
      },
      error: () => {
        this.notify('Failed to load tax vouchers', 'error');
        this.loading = false;
      }
    });
  }

  openNew() {
    this.form.reset({
      date:       new Date(),
      netAmount:  0,
      vat:        5,
      amount:     0,
      branch:     this.auth.branch,
      preparedBy: this.auth.employee
    });
    this.showForm = true;
  }

  save() {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    const dto: TaxVoucher = {
      ...raw,
      date: this.toDateStr(raw.date as any)
    };

    this.svc.saveTax(dto).subscribe({
      next: () => {
        this.notify('Tax voucher saved successfully', 'success');
        this.showForm = false;
        this.load();
      },
      error: () => this.notify('Save failed', 'error')
    });
  }

  cancel() {
    this.showForm = false;
    this.form.reset();
  }

  applyFilter(e: Event) {
    this.dataSource.filter =
      (e.target as HTMLInputElement).value.trim().toLowerCase();
  }

  private toDateStr(d: Date): string {
    return d.toISOString().split('T')[0];
  }

  private notify(msg: string, type: 'success' | 'error') {
    this.snack.open(msg, 'Close', {
      duration:           3000,
      horizontalPosition: 'right',
      verticalPosition:   'top',
      panelClass: type === 'success' ? ['snack-success'] : ['snack-error']
    });
  }
}