import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "@/test/axe";
import { TextArea, TextField } from "../Field";

describe("TextField", () => {
  it("associates label, hint and error", () => {
    render(<TextField label="E-poçt" name="email" required hint="İpucu" error="Düzgün e-poçt daxil edin." />);
    const input = screen.getByRole("textbox", { name: /E-poçt/ });
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("İpucu Düzgün e-poçt daxil edin.");
  });

  it("without error: not invalid, no dangling describedby", () => {
    render(<TextField label="Mövzu" name="subject" optionalLabel="istəyə bağlı" />);
    const input = screen.getByRole("textbox", { name: /Mövzu/ });
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
    expect(screen.getByText("(istəyə bağlı)")).toBeInTheDocument();
  });
});

describe("TextArea", () => {
  it("shows the character counter and keeps maxLength", () => {
    render(<TextArea label="Mesaj" name="message" maxLength={5000} showCount value="Salam" onChange={() => {}} />);
    expect(screen.getByRole("textbox", { name: "Mesaj" })).toHaveAttribute("maxlength", "5000");
    expect(screen.getByText("5 / 5000")).toBeInTheDocument();
  });
});

it("form fields have no axe violations (valid and invalid)", async () => {
  const { container } = render(
    <form>
      <TextField label="Ad və soyad" name="fullName" required />
      <TextField label="E-poçt" name="email" type="email" required error="Düzgün e-poçt daxil edin." />
      <TextArea label="Mesaj" name="message" hint="Ən azı 10 simvol" />
    </form>,
  );
  await expectNoAxeViolations(container);
});
