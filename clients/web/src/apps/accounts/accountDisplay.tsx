import { Badge } from "@/components/ui/badge";
import type { Account } from "@/mocks/accounts";
import { formatMoney } from "@/shell/format";

import { statusBadgeVariants, statusLabels } from "./accountStatus";

export function PnL({ account }: { account: Account }) {
  const value = Number(account.dayPnl);
  const tone = value > 0 ? "text-gain" : value < 0 ? "text-loss" : "text-muted-foreground";
  return <span className={tone}>{formatMoney(account.dayPnl, account.currency, true)}</span>;
}

export function StatusBadge({ status }: { status: Account["status"] }) {
  return <Badge variant={statusBadgeVariants[status]}>{statusLabels[status]}</Badge>;
}
