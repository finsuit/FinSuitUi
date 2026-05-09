// src/app/core/models/chart-of-account.model.ts
export interface ChartOfAccount {
  accountCode: string;
  nature:      string;
  group:       string;
  subgroup:    string;
  accountHead: string;
  type?:       string;
  amount?:     number;
  amount1?:    number;
}