// src/app/features/reports/ledger/ledger.component.ts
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
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ReportService } from '../../../core/services/report.service';
import { AccountService } from '../../../core/services/account.service';
import { AuthService } from '../../../core/services/auth.service';
import { LedgerRow } from '../../../core/models/report.model';
import { ChartOfAccount } from '../../../core/models/chart-of-account.model';

@Component({
  selector: 'app-ledger',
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
    MatProgressBarModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './ledger.component.html',
  styleUrls:   ['./ledger.component.scss']
})
export class LedgerComponent implements OnInit {
  private svc    = inject(ReportService);
  private accSvc = inject(AccountService);
  private auth   = inject(AuthService);
  private fb     = inject(FormBuilder);
  private snack  = inject(MatSnackBar);

  loading    = false;
  accounts:  ChartOfAccount[] = [];
  dataSource = new MatTableDataSource<LedgerRow>([]);

  displayedColumns = [
    'dnum','date','debit','credit','runningBalance','remarks'
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort)      sort!: MatSort;

  filterForm = this.fb.group({
    accountHead: ['', Validators.required],
    from:        [new Date(new Date().getFullYear(), 0, 1), Validators.required],
    to:          [new Date(), Validators.required]
  });

  get totalDebit(): number {
    return this.dataSource.data.reduce((s, r) => s + (r.debit ?? 0), 0);
  }
  get totalCredit(): number {
    return this.dataSource.data.reduce((s, r) => s + (r.credit ?? 0), 0);
  }
  get closingBalance(): number {
    const last = this.dataSource.data.at(-1);
    return last?.runningBalance ?? 0;
  }

  ngOnInit() {
    this.accSvc.getChartOfAccounts()
      .subscribe(data => this.accounts = data);
  }

  load() {
    if (this.filterForm.invalid) return;
    const { accountHead, from, to } = this.filterForm.value;
    this.loading = true;

    this.svc.getLedger(
      accountHead!,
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
        this.snack.open('Failed to load ledger', 'Close',
          { duration: 3000, panelClass: ['snack-error'] });
        this.loading = false;
      }
    });
  }

  print() { window.print(); }

  private toDateStr(d: Date): string {
    return d.toISOString().split('T')[0];
  }
}