// src/app/core/models/voucher.model.ts
export interface BankVoucher {
  dnum:        string;
  accountHead: string;
  debit?:      number;
  credit?:     number;
  checkNo?:    string;
  remarks?:    string;
  date?:       string;
  branch?:     string;
}

export interface PdcVoucher {
  dnum:            string;
  date:            string;
  accountHead:     string;
  debit?:          number;
  credit?:         number;
  remarks?:        string;
  department:      string;
  branch:          string;
  maturedDate?:    string;
  checkNo?:        string;
  status?:         string;
  receiptPayment?: string;
}

export interface TaxVoucher {
  dnum?:        string | null;
  accountHead?: string | null;
  netAmount?:   number | null;
  amount?:      number | null;
  vat?:         number | null;
  trn?:         string | null;
  invoice?:     string | null;
  remarks?:     string | null;
  date?:        string | null;
  branch?:      string | null;
  preparedBy?:  string | null;
}