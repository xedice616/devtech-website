"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
}

/**
 * Disclosure list (FAQ). Each header is a real <button> inside a heading, with aria-expanded/aria-controls;
 * several items may be open at once. Collapsed panels stay in the DOM but `hidden`, so find-in-page still
 * works after expanding and nothing is read out while closed.
 */
export function Accordion({ items, headingLevel = 3, className }: {
  items: AccordionItem[];
  headingLevel?: 2 | 3 | 4;
  className?: string;
}) {
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const baseId = useId();
  const Heading = `h${headingLevel}` as const;

  const toggle = (id: string) =>
    setOpen((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className={cn("divide-y divide-line border-y border-line", className)}>
      {items.map((item) => {
        const expanded = open.has(item.id);
        const buttonId = `${baseId}-${item.id}-button`;
        const panelId = `${baseId}-${item.id}-panel`;
        return (
          <div key={item.id}>
            <Heading className="m-0">
              <button
                type="button"
                id={buttonId}
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="group flex min-h-14 w-full items-center justify-between gap-6 py-5 text-left text-h4 font-semibold text-fg"
              >
                <span>{item.title}</span>
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line transition-colors group-hover:bg-surface-muted">
                  <Icon
                    name="chevronDown"
                    className={cn(
                      "size-4.5 transition-transform duration-(--duration-base) ease-(--ease-out-soft)",
                      expanded && "rotate-180",
                    )}
                  />
                </span>
              </button>
            </Heading>
            <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!expanded} className="pb-6 pr-12 text-fg-muted">
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
