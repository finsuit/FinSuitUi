// src/app/core/services/account.service.ts
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { ChartOfAccount } from '../models/chart-of-account.model';

@Injectable({ providedIn: 'root' })
export class AccountService {
  private api = inject(ApiService);

  getChartOfAccounts() {
    return this.api.get<ChartOfAccount[]>('/api/accounts/chart');
  }

  getByCode(code: string) {
    return this.api.get<ChartOfAccount>(`/api/accounts/chart/${code}`);
  }

  create(dto: ChartOfAccount) {
    return this.api.post<boolean>('/api/accounts/chart', dto);
  }

  update(code: string, dto: ChartOfAccount) {
    return this.api.put<boolean>(`/api/accounts/chart/${code}`, dto);
  }

  delete(code: string) {
    return this.api.delete<boolean>(`/api/accounts/chart/${code}`);
  }
}