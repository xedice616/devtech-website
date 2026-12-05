"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * Modal dialog on the native <dialog> element (UX-WIREFRAMES §7): showModal() makes the page inert and traps
 * focus, Esc closes it, focus returns to the element that opened it. Full screen on mobile, centred
 * (max ~720px) from `sm` up. Clicking the backdrop also closes it.
 */
export function Dialog({ open, onClose, title, closeLabel, children, className }: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  /** Accessible label of the close button, e.g. t("a11y.close"). */
  closeLabel: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocusTo = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocusTo.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={() => {
        returnFocusTo.current?.focus();
        if (open) onClose();
      }}
      onCancel={(event) => {
        event.preventDefault(); // let React state drive closing
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose(); // click on the ::backdrop area
      }}
      className={cn(
        "surface-light m-0 h-dvh max-h-none w-full max-w-none bg-surface p-0 text-fg",
        "sm:m-auto sm:h-auto sm:max-h-[min(85dvh,52rem)] sm:w-[90vw] sm:max-w-(--container-prose) sm:rounded-2xl sm:shadow-lg",
        "backdrop:bg-forest-950/60 backdrop:backdrop-blur-[2px]",
        className,
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5 sm:px-8">
          <h2 id={titleId} className="font-display text-h3 font-medium">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-fg-muted hover:bg-surface-muted hover:text-fg"
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">{children}</div>
      </div>
    </dialog>
  );
}
