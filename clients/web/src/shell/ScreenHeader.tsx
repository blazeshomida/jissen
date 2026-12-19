import type { LinkProps } from "@tanstack/react-router";

import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

/** A stack screen header: an Up link to the parent screen and the screen's heading. */
export function ScreenHeader({
  title,
  up,
  children,
}: {
  title: string;
  up: { label: string; to: NonNullable<LinkProps["to"]> };
  children?: React.ReactNode;
}) {
  return (
    <header className="grid gap-2">
      <Link
        className="flex w-fit items-center gap-1 text-sm text-muted-foreground underline-offset-4 hover:underline"
        to={up.to}
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        {up.label}
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {children}
    </header>
  );
}
