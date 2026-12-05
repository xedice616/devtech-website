import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./Container";

export type SectionSurface = "light" | "subtle" | "dark";

const SURFACES: Record<SectionSurface, string> = {
  light: "surface-light",
  subtle: "surface-light bg-canvas-subtle",
  dark: "surface-dark",
};

/** Eyebrow label above a heading. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 text-eyebrow font-semibold uppercase text-accent", className)}>
      <span aria-hidden="true" className="h-px w-8 bg-current opacity-60" />
      {children}
    </p>
  );
}

/**
 * The shared section frame (INFORMATION-ARCHITECTURE §5): eyebrow → h2 → optional intro → content → optional CTA.
 * The heading labels the landmark, so every section is announced by name.
 */
export function Section({
  id,
  eyebrow,
  title,
  intro,
  surface = "light",
  headingLevel = 2,
  action,
  className,
  children,
}: {
  id: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  surface?: SectionSurface;
  headingLevel?: 1 | 2;
  action?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const headingId = `${id}-heading`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("py-(--spacing-section)", SURFACES[surface], className)}
    >
      <Container>
        <div className="max-w-3xl">
          {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
          <Heading id={headingId} className={cn("font-display font-medium", headingLevel === 1 ? "text-h1" : "text-h2")}>
            {title}
          </Heading>
          {intro && <div className="mt-5 text-lead text-fg-muted">{intro}</div>}
        </div>
        {children && <div className="mt-10 md:mt-14">{children}</div>}
        {action && <div className="mt-10">{action}</div>}
      </Container>
    </section>
  );
}
