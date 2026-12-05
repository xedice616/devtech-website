import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "@/test/axe";
import { Alert } from "../Alert";
import { Avatar, initials } from "../Avatar";
import { Badge } from "../Badge";
import { Button } from "../Button";
import { buttonClasses } from "../buttonStyles";
import { Card, CardBody, CardMedia, CardTitle } from "../Card";
import { EmptyState } from "../EmptyState";
import { Section } from "../Section";

describe("Button", () => {
  it("is a type=button by default and calls onClick", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Göndər</Button>);
    const button = screen.getByRole("button", { name: "Göndər" });
    expect(button).toHaveAttribute("type", "button");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("loading: stays focusable, is marked busy, ignores clicks and shows the loading label", () => {
    const onClick = vi.fn();
    render(
      <Button loading loadingLabel="Göndərilir…" onClick={onClick}>
        Göndər
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Göndərilir…" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("variants and sizes keep the 44px minimum touch target", () => {
    expect(buttonClasses({ size: "md" })).toContain("min-h-11");
    expect(buttonClasses({ size: "lg" })).toContain("min-h-13");
    expect(buttonClasses({ variant: "secondary", fullWidth: true })).toContain("w-full");
  });
});

describe("Alert", () => {
  it("errors are announced assertively, other tones politely", () => {
    const { rerender } = render(<Alert tone="error">Xəta</Alert>);
    expect(screen.getByRole("alert")).toHaveTextContent("Xəta");
    rerender(<Alert tone="success">Uğurlu</Alert>);
    expect(screen.getByRole("status")).toHaveTextContent("Uğurlu");
  });
});

describe("Avatar", () => {
  it("builds initials, including Azerbaijani letters", () => {
    expect(initials("Ad Soyad")).toBe("AS");
    expect(initials("əli şəmsi")).toBe("ƏŞ");
    expect(initials("  Çinarə  ")).toBe("Ç");
    expect(initials("")).toBe("");
    expect(initials("[Placeholder] Mentor 1")).toBe("P1");
  });

  it("is decorative (the card announces the name)", () => {
    const { container } = render(<Avatar name="Ad Soyad" />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    expect(container).toHaveTextContent("AS");
  });

  it("uses the photo when given", () => {
    const { container } = render(<Avatar name="Ad Soyad" src="/images/people/x.webp" />);
    expect(container.querySelector("img")).toHaveAttribute("src", "/images/people/x.webp");
  });
});

describe("Section", () => {
  it("is a region named by its heading and carries the anchor id", () => {
    render(<Section id="team" eyebrow="DevTech" title="Komanda" intro="Giriş" />);
    const region = screen.getByRole("region", { name: "Komanda" });
    expect(region).toHaveAttribute("id", "team");
    expect(screen.getByRole("heading", { level: 2, name: "Komanda" })).toBeInTheDocument();
  });

  it("can render the page h1", () => {
    render(<Section id="home" title="DevTech" headingLevel={1} />);
    expect(screen.getByRole("heading", { level: 1, name: "DevTech" })).toBeInTheDocument();
  });
});

describe("static primitives are accessible", () => {
  it("has no axe violations", async () => {
    const { container } = render(
      <main>
        <Section id="demo" eyebrow="Eyebrow" title="Başlıq" intro="Giriş">
          <Card>
            <CardMedia />
            <CardBody>
              <Badge tone="brand">Başlanğıc</Badge>
              <CardTitle>Kart</CardTitle>
              <p>Mətn</p>
            </CardBody>
          </Card>
          <EmptyState message="Hələ heç nə əlavə olunmayıb." />
          <Alert tone="info" title="Məlumat">Mətn</Alert>
          <Button>Göndər</Button>
        </Section>
      </main>,
    );
    await expectNoAxeViolations(container);
  });
});
