import type { LinkProps } from "@tanstack/react-router";

import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

import { SearchButton } from "./SearchButton";

/**
 * A stack screen header.
 *
 * Phones follow iOS: a sticky bar with a round Back button, the title centered and
 * an action capsule on the trailing side. From the md breakpoint it becomes a
 * desktop toolbar: an Up link with the parent's name, a large title and a search
 * field on the trailing side. Children (such as a short description) follow the
 * header and scroll with the content.
 */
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
    <>
      <header className="max-md:sticky max-md:top-0 max-md:z-10 max-md:-mx-4 max-md:bg-linear-to-b max-md:from-background max-md:from-60% max-md:to-transparent max-md:px-4 max-md:pt-2 max-md:pb-4">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 md:grid-cols-[1fr_auto]">
          {/* buttonVariants on the Link keeps link semantics (Base UI Button adds role="button"). */}
          <Link
            to={up.to}
            aria-label={`Back to ${up.label}`}
            className={buttonVariants({
              variant: "ghost",
              size: "icon-lg",
              className:
                "material-translucent size-11 justify-self-start rounded-full border-0 p-0 ring-1 ring-foreground/5 md:size-auto md:h-8 md:bg-transparent! md:px-2 md:ring-0 md:before:content-none md:-ml-2 md:text-link dark:ring-foreground/10",
            })}
          >
            <ChevronLeft aria-hidden="true" className="size-6 md:size-4" />
            <span className="max-md:sr-only">{up.label}</span>
          </Link>
          <h1 className="col-start-2 row-start-1 truncate text-center text-headline md:col-span-2 md:col-start-1 md:row-start-2 md:text-left md:text-large-title">
            {title}
          </h1>
          <div className="col-start-3 row-start-1 justify-self-end md:col-start-2">
            <div className="material-translucent rounded-full ring-1 ring-foreground/5 md:hidden dark:ring-foreground/10">
              <SearchButton variant="icon" />
            </div>
            <SearchButton variant="field" className="w-56 max-md:hidden" />
          </div>
        </div>
      </header>
      {children}
    </>
  );
}
