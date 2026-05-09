// src/app/core/models/report.model.ts
export interface TrialBalanceRow {
  nature:      string;
  group:       string;
  subgroup:    string;
  accountHead: string;
  totalDebit:  number;
  totalCredit: number;
  balance:     number;
}

export interface LedgerRow {
  dnum:           string;
  date:           string;
  accountHead:    string;
  debit?:         number;
  credit?:        number;
  runningBalance: number;
  remarks?:       string;
  branch:         string;
}