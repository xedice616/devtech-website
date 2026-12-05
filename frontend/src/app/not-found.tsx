import Link from "next/link";
import "./globals.css";

/** Fallback for paths outside any locale (rare: the proxy prefixes almost everything with /az or /en). */
export default function GlobalNotFound() {
  return (
    <html lang="az">
      <body className="grid min-h-dvh place-items-center p-6 text-center">
        <main>
          <h1 className="text-2xl font-semibold">404</h1>
          <p className="mt-4">
            <Link className="underline" href="/az" hrefLang="az" lang="az">
              Ana səhifə
            </Link>
            {" · "}
            <Link className="underline" href="/en" hrefLang="en" lang="en">
              Home
            </Link>
          </p>
        </main>
      </body>
    </html>
  );
}
