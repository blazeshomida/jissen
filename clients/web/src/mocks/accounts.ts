/**
 * Mock accounts shaped like the future API: decimal strings for money,
 * UTC ISO 8601 timestamps and stable string ids.
 */
export type DecimalString = `${number}`;

export interface Account {
  id: string;
  name: string;
  provider: string;
  kind: "prop" | "broker";
  status: "active" | "evaluation" | "closed";
  currency: "USD";
  balance: DecimalString;
  dayPnl: DecimalString;
  updatedAt: string;
}

export const accounts: readonly Account[] = [
  {
    id: "demo-01",
    name: "Evaluation 50K",
    provider: "Demo Prop Firm",
    kind: "prop",
    status: "evaluation",
    currency: "USD",
    balance: "51240.50",
    dayPnl: "412.25",
    updatedAt: "2026-12-18T21:00:00Z",
  },
  {
    id: "demo-02",
    name: "Funded 100K",
    provider: "Demo Prop Firm",
    kind: "prop",
    status: "active",
    currency: "USD",
    balance: "100875.00",
    dayPnl: "-318.75",
    updatedAt: "2026-12-18T21:00:00Z",
  },
  {
    id: "demo-03",
    name: "Futures cash",
    provider: "Demo Broker",
    kind: "broker",
    status: "active",
    currency: "USD",
    balance: "24310.12",
    dayPnl: "0",
    updatedAt: "2026-12-18T21:05:00Z",
  },
  {
    id: "demo-04",
    name: "Evaluation 25K",
    provider: "Demo Prop Firm",
    kind: "prop",
    status: "closed",
    currency: "USD",
    balance: "23650.00",
    dayPnl: "0",
    updatedAt: "2026-11-30T21:00:00Z",
  },
];

export function findAccount(id: string): Account | undefined {
  return accounts.find((account) => account.id === id);
}
