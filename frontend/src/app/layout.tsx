import type { ReactNode } from "react";

/** Pass-through root layout: <html> lives in app/[locale]/layout.tsx so its `lang` follows the URL. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
