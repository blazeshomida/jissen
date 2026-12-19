import type { Account } from "@/mocks/accounts";

export const statusLabels: Record<Account["status"], string> = {
  active: "Active",
  evaluation: "Evaluation",
  closed: "Closed",
};
