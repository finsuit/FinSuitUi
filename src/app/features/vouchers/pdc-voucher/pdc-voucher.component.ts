// src/app/features/vouchers/pdc-voucher/pdc-voucher.component.ts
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
import { MatChipsModule } from '@angular/material/chips';
import { VoucherService } from '../../../core/services/voucher.service';
import { AccountService } from '../../../core/services/account.service';
import { AuthService } from '../../../core/services/auth.service';
import { PdcVoucher } from '../../../core/models/voucher.model';
import { ChartOfAccount } from '../../../core/models/chart-of-account.model';

@Component({
  selector: 'app-pdc-voucher',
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
    MatNativeDateModule,
    MatChipsModule
  ],
  templateUrl: './pdc-voucher.component.html',
  styleUrls:   ['./pdc-voucher.component.scss']
})
export class PdcVoucherComponent implements OnInit {
  private svc    = inject(VoucherService);
  private accSvc = inject(AccountService);
  private auth   = inject(AuthService);
  private fb     = inject(FormBuilder);
  private snack  = inject(MatSnackBar);

  loading  = false;
  showForm = false;

  accounts:  ChartOfAccount[] = [];
  dataSource = new MatTableDataSource<PdcVoucher>([]);

  displayedColumns = [
    'dnum', 'date', 'accountHead', 'debit', 'credit',
    'checkNo', 'maturedDate', 'status', 'receiptPayment', 'actions'
  ];

  statuses         = ['Pending', 'Cleared', 'Bounced', 'Cancelled'];
  receiptPayments  = ['Receipt', 'Payment'];
  departments      = ['Accounts', 'Operations', 'HR', 'Management'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort)      sort!: MatSort;

  filterForm = this.fb.group({
    from: [new Date(new Date().getFullYear(), 0, 1)],
    to:   [new Date()]
  });

  form = this.fb.group({
    dnum:           [''],
    date:           [new Date(), Validators.required],
    accountHead:    ['',         Validators.required],
    debit:          [0],
    credit:         [0],
    remarks:        [''],
    department:     ['',         Validators.required],
    branch:         [this.auth.branch],
    maturedDate:    [null],
    checkNo:        ['',         Validators.required],
    status:         ['Pending',  Validators.required],
    receiptPayment: ['Receipt',  Validators.required]
  });

  ngOnInit() {
    this.loadAccounts();
    this.load();
  }

  loadAccounts() {
    this.accSvc.getChartOfAccounts()
      .subscribe(data => this.accounts = data);
  }

  load() {
    const { from, to } = this.filterForm.value;
    this.loading = true;
    this.svc.getPdcVouchers(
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
        this.notify('Failed to load PDC vouchers', 'error');
        this.loading = false;
      }
    });
  }

  openNew() {
    this.form.reset({
      date:           new Date(),
      debit:          0,
      credit:         0,
      branch:         this.auth.branch,
      status:         'Pending',
      receiptPayment: 'Receipt'
    });
    this.showForm = true;
  }

  save() {
    if (this.form.invalid) return;
    const dto = {
      ...this.form.value,
      date:        this.toDateStr(this.form.value.date as any),
      maturedDate: this.form.value.maturedDate
        ? this.toDateStr(this.form.value.maturedDate as any)
        : null
    } as PdcVoucher;

    this.svc.savePdc(dto).subscribe({
      next: () => {
        this.notify('PDC Voucher saved successfully', 'success');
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

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      Pending:   'badge-pending',
      Cleared:   'badge-cleared',
      Bounced:   'badge-bounced',
      Cancelled: 'badge-cancelled'
    };
    return map[status] ?? '';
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