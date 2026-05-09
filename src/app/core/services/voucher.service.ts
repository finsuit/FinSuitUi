// core/services/voucher.service.ts
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { BankVoucher, PdcVoucher, TaxVoucher } from '../models/voucher.model';

@Injectable({ providedIn: 'root' })
export class VoucherService {
  private api = inject(ApiService);

  // Bank
  getBankVouchers(branch: string, from: string, to: string) {
    return this.api.get<BankVoucher[]>('/api/vouchers/bank', { branch, from, to });
  }
  saveBank(dto: BankVoucher) {
    return this.api.post<boolean>('/api/vouchers/bank', dto);
  }

  // PDC
  getPdcVouchers(branch: string, from: string, to: string) {
    return this.api.get<PdcVoucher[]>('/api/vouchers/pdc', { branch, from, to });
  }
  savePdc(dto: PdcVoucher) {
    return this.api.post<boolean>('/api/vouchers/pdc', dto);
  }

  // Tax
  getTaxVouchers(branch: string, from: string, to: string) {
    return this.api.get<TaxVoucher[]>('/api/vouchers/tax', { branch, from, to });
  }
  saveTax(dto: TaxVoucher) {
    return this.api.post<boolean>('/api/vouchers/tax', dto);
  }
}