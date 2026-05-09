// src/app/features/reports/trial-balance/trial-balance.component.ts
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
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { ReportService } from '../../../core/services/report.service';
import { AuthService } from '../../../core/services/auth.service';
import { TrialBalanceRow } from '../../../core/models/report.model';

@Component({
  selector: 'app-trial-balance',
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
    MatSnackBarModule,
    MatProgressBarModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDividerModule
  ],
  templateUrl: './trial-balance.component.html',
  styleUrls:   ['./trial-balance.component.scss']
})
export class TrialBalanceComponent implements OnInit {
  private svc   = inject(ReportService);
  private auth  = inject(AuthService);
  private fb    = inject(FormBuilder);
  private snack = inject(MatSnackBar);

  loading    = false;
  dataSource = new MatTableDataSource<TrialBalanceRow>([]);

  displayedColumns = [
    'nature','group','subgroup',
    'accountHead','totalDebit','totalCredit','balance'
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort)      sort!: MatSort;

  filterForm = this.fb.group({
    from:   [new Date(new Date().getFullYear(), 0, 1), Validators.required],
    to:     [new Date(),                               Validators.required]
  });

  get grandTotalDebit(): number {
    return this.dataSource.data.reduce((s, r) => s + r.totalDebit, 0);
  }
  get grandTotalCredit(): number {
    return this.dataSource.data.reduce((s, r) => s + r.totalCredit, 0);
  }
  get grandBalance(): number {
    return this.grandTotalDebit - this.grandTotalCredit;
  }

  ngOnInit() { this.load(); }

  load() {
    if (this.filterForm.invalid) return;
    const { from, to } = this.filterForm.value;
    this.loading = true;

    this.svc.getTrialBalance(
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
        this.snack.open('Failed to load trial balance', 'Close',
          { duration: 3000, panelClass: ['snack-error'] });
        this.loading = false;
      }
    });
  }

  applyFilter(e: Event) {
    this.dataSource.filter =
      (e.target as HTMLInputElement).value.trim().toLowerCase();
  }

  print() { window.print(); }

  private toDateStr(d: Date): string {
    return d.toISOString().split('T')[0];
  }
}