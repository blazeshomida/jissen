import type { Account } from "@/mocks/accounts";

export const statusLabels: Record<Account["status"], string> = {
  active: "Active",
  evaluation: "Evaluation",
  closed: "Closed",
};

export const statusBadgeVariants = {
  active: "secondary",
  evaluation: "outline",
  closed: "ghost",
} as const satisfies Record<Account["status"], "secondary" | "outline" | "ghost">;
