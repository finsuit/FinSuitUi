// src/app/core/services/report.service.ts
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { TrialBalanceRow, LedgerRow } from '../models/report.model';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private api = inject(ApiService);

  getTrialBalance(branch: string, from: string, to: string) {
    return this.api.get<TrialBalanceRow[]>(
      '/api/reports/trial-balance', { branch, from, to });
  }

  getLedger(accountHead: string, branch: string, from: string, to: string) {
    return this.api.get<LedgerRow[]>(
      '/api/reports/ledger', { accountHead, branch, from, to });
  }
}