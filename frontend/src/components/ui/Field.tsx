"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

interface FieldFrameProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Text shown after the label for optional fields, e.g. t("form.optional"). Required fields show "*". */
  optionalLabel?: ReactNode;
  required?: boolean;
  className?: string;
}

const controlClasses = cn(
  "block w-full rounded-md border bg-surface px-4 text-base text-fg placeholder:text-fg-subtle",
  "transition-[border-color,box-shadow] duration-(--duration-fast)",
  "focus:outline-none focus-visible:outline-none focus:border-focus focus:ring-3 focus:ring-focus/25",
  "disabled:cursor-not-allowed disabled:opacity-60",
);

function useFieldIds(idProp?: string) {
  const generated = useId();
  const id = idProp ?? `field-${generated}`;
  return { id, hintId: `${id}-hint`, errorId: `${id}-error` };
}

function describedBy(...ids: (string | false | undefined)[]) {
  const value = ids.filter(Boolean).join(" ");
  return value || undefined;
}

function FieldFrame({
  id,
  hintId,
  errorId,
  label,
  hint,
  error,
  optionalLabel,
  required,
  className,
  children,
}: FieldFrameProps & { id: string; hintId: string; errorId: string; children: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-[0.9375rem] font-semibold text-fg">
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-1 text-danger">
            *
          </span>
        ) : (
          optionalLabel && <span className="ml-2 font-normal text-fg-subtle">({optionalLabel})</span>
        )}
      </label>
      {hint && (
        <p id={hintId} className="text-sm text-fg-muted">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-sm font-medium text-danger">
          <Icon name="alert" className="mt-px size-4" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export type TextFieldProps = FieldFrameProps & Omit<InputHTMLAttributes<HTMLInputElement>, "className">;

/** Labelled text input with hint and error wired to aria-describedby / aria-invalid. */
export function TextField({ id: idProp, label, hint, error, optionalLabel, required, className, ...input }: TextFieldProps) {
  const { id, hintId, errorId } = useFieldIds(idProp);
  return (
    <FieldFrame {...{ id, hintId, errorId, label, hint, error, optionalLabel, required, className }}>
      <input
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hint ? hintId : undefined, error ? errorId : undefined)}
        className={cn(controlClasses, "min-h-12", error ? "border-danger" : "border-line-strong")}
        {...input}
      />
    </FieldFrame>
  );
}

export type TextAreaProps = FieldFrameProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> & {
    /** Renders "used / max" under the field when maxLength is set. */
    showCount?: boolean;
  };

/** Labelled multi-line input; optional character counter (not a live region, to avoid per-keystroke announcements). */
export function TextArea({
  id: idProp,
  label,
  hint,
  error,
  optionalLabel,
  required,
  className,
  showCount,
  maxLength,
  value,
  rows = 6,
  ...textarea
}: TextAreaProps) {
  const { id, hintId, errorId } = useFieldIds(idProp);
  // Code points, like the validation rules (an emoji counts as one character).
  const length = typeof value === "string" ? Array.from(value).length : 0;
  return (
    <FieldFrame {...{ id, hintId, errorId, label, hint, error, optionalLabel, required, className }}>
      <textarea
        id={id}
        rows={rows}
        required={required}
        maxLength={maxLength}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hint ? hintId : undefined, error ? errorId : undefined)}
        className={cn(controlClasses, "resize-y py-3 leading-relaxed", error ? "border-danger" : "border-line-strong")}
        {...textarea}
      />
      {showCount && maxLength !== undefined && (
        <p aria-hidden="true" className="self-end text-xs tabular-nums text-fg-subtle">
          {length} / {maxLength}
        </p>
      )}
    </FieldFrame>
  );
}
