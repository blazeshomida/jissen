import type { Account } from "@/mocks/accounts";
import { formatMoney } from "@/shell/format";

export function PnL({ account }: { account: Account }) {
  const value = Number(account.dayPnl);
  const tone =
    value > 0
      ? "text-emerald-600 dark:text-emerald-400"
      : value < 0
        ? "text-red-600 dark:text-red-400"
        : "text-muted-foreground";
  return <span className={tone}>{formatMoney(account.dayPnl, account.currency, true)}</span>;
}
