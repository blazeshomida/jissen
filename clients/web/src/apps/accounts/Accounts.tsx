import { Link, Outlet } from "@tanstack/react-router";

import { Item, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { accounts } from "@/mocks/accounts";
import { formatMoney } from "@/shell/format";
import { ScreenHeader } from "@/shell/ScreenHeader";

import { PnL, StatusBadge } from "./accountDisplay";

export function AccountsLayout() {
  return (
    <main className="mx-auto grid w-full max-w-3xl gap-6 p-4 sm:p-8">
      <Outlet />
    </main>
  );
}

export function AccountsList() {
  return (
    <>
      <ScreenHeader title="Accounts" up={{ label: "Home", to: "/" }}>
        <p className="text-subheadline text-muted-foreground">
          Mock data. Day P&amp;L as of the last update.
        </p>
      </ScreenHeader>
      <ul className="flex flex-col gap-2">
        {accounts.map((account) => (
          <li key={account.id}>
            <Item
              variant="outline"
              render={<Link to="/accounts/$accountId" params={{ accountId: account.id }} />}
            >
              <ItemContent>
                <ItemTitle>
                  {account.name}
                  <StatusBadge status={account.status} />
                </ItemTitle>
                <ItemDescription>{account.provider}</ItemDescription>
              </ItemContent>
              <ItemContent className="flex-none items-end tabular-nums">
                <ItemTitle>{formatMoney(account.balance, account.currency)}</ItemTitle>
                <ItemDescription>
                  <PnL account={account} />
                </ItemDescription>
              </ItemContent>
            </Item>
          </li>
        ))}
      </ul>
    </>
  );
}
