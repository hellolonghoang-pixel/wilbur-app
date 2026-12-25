/**
 * These follow the field names Plaid uses for accounts, transactions and
 * credit card liabilities, so real data can replace the samples without
 * changing any screen.
 */
export type Account = {
  account_id: string;
  name: string;
  official_name: string;
  mask: string;
  type: 'credit';
  subtype: 'credit card';
  balances: { current: number; limit: number | null; iso_currency_code: string };
};

export type Liability = {
  account_id: string;
  /** YYYY-MM-DD */
  next_payment_due_date: string;
};

export type Transaction = {
  transaction_id: string;
  account_id: string;
  /** Positive means money spent, as in Plaid. */
  amount: number;
  iso_currency_code: string;
  /** YYYY-MM-DD */
  date: string;
  datetime: string | null;
  name: string;
  merchant_name: string | null;
  pending: boolean;
  personal_finance_category: { primary: string; detailed: string };
};
