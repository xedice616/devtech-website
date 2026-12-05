import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, securityHeaders } from "./security-headers";

function directives(policy: string): Map<string, string[]> {
  return new Map(
    policy.split(";").map((part) => {
      const [name, ...values] = part.trim().split(/\s+/);
      return [name!, values];
    }),
  );
}

describe("security headers", () => {
  it("production CSP allows only this origin and forbids framing, plugins and eval", () => {
    const csp = directives(contentSecurityPolicy({ dev: false }));

    expect(csp.get("default-src")).toEqual(["'self'"]);
    expect(csp.get("connect-src")).toEqual(["'self'"]);
    expect(csp.get("font-src")).toEqual(["'self'"]);
    expect(csp.get("object-src")).toEqual(["'none'"]);
    expect(csp.get("frame-ancestors")).toEqual(["'none'"]);
    expect(csp.get("base-uri")).toEqual(["'self'"]);
    expect(csp.get("form-action")).toEqual(["'self'"]);
    expect(csp.get("script-src")).not.toContain("'unsafe-eval'");
    // No third-party origin anywhere in the policy.
    expect([...csp.values()].flat().filter((v) => /^https?:/.test(v))).toEqual([]);
  });

  it("dev CSP adds only what hot reloading needs", () => {
    const csp = directives(contentSecurityPolicy({ dev: true }));

    expect(csp.get("script-src")).toContain("'unsafe-eval'");
    expect(csp.get("connect-src")).toEqual(["'self'", "ws:", "wss:"]);
  });

  it("sends the standard hardening headers", () => {
    const headers = Object.fromEntries(securityHeaders({ dev: false }).map(({ key, value }) => [key, value]));

    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["X-Frame-Options"]).toBe("DENY");
    expect(headers["Permissions-Policy"]).toContain("camera=()");
    expect(headers["Cross-Origin-Opener-Policy"]).toBe("same-origin");
    // HSTS belongs to the HTTPS terminator (Caddy), not to Next.js.
    expect(headers["Strict-Transport-Security"]).toBeUndefined();
  });
});
