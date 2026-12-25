import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { TODAY, transactions as sample } from './sample';
import type { Transaction } from './types';

type Store = {
  transactions: Transaction[];
  addPurchase: (p: { name: string; amount: number; account_id: string }) => void;
  budget: number;
  setBudget: (n: number) => void;
  hidden: boolean;
  setHidden: (v: boolean) => void;
  reset: () => void;
};

const Ctx = createContext<Store | null>(null);
const BUDGET = 1600;

/** Holds everything in memory. The Plaid sync will fill `transactions` later. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState(sample);
  const [budget, setBudget] = useState(BUDGET);
  const [hidden, setHidden] = useState(false);

  const value = useMemo<Store>(
    () => ({
      transactions,
      budget,
      setBudget,
      hidden,
      setHidden,
      addPurchase: ({ name, amount, account_id }) =>
        setTransactions((list) => [
          {
            transaction_id: `manual-${list.length}`,
            account_id,
            amount,
            iso_currency_code: 'USD',
            date: TODAY,
            datetime: null,
            name,
            merchant_name: null,
            pending: false,
            personal_finance_category: { primary: 'GENERAL_MERCHANDISE', detailed: 'GENERAL_MERCHANDISE_OTHER_GENERAL_MERCHANDISE' },
          },
          ...list,
        ]),
      reset: () => {
        setTransactions(sample);
        setBudget(BUDGET);
        setHidden(false);
      },
    }),
    [transactions, budget, hidden],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore needs a StoreProvider');
  return v;
}
