import type { LinkProps } from "@tanstack/react-router";

import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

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
    <header className="grid justify-items-start gap-2">
      {/* buttonVariants on the Link keeps link semantics (Base UI Button adds role="button"). */}
      <Link
        to={up.to}
        className={buttonVariants({
          variant: "ghost",
          size: "sm",
          className: "-ml-2 text-link",
        })}
      >
        <ChevronLeft data-icon="inline-start" aria-hidden="true" />
        {up.label}
      </Link>
      <h1 className="text-large-title">{title}</h1>
      {children}
    </header>
  );
}
