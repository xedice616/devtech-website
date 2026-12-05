import { describe, expect, it } from "vitest";
import { normalizeContact, parseServerErrors, validateContact, validateContactField } from "./contact";

describe("contact validation (mirrors ARCHITECTURE §11)", () => {
  it("accepts a valid message", () => {
    expect(validateContact({ fullName: "Ad Soyad", email: "ad@example.az", subject: "Salam", message: "On simvoldan uzun mesaj." })).toEqual({});
  });

  it("checks required, length and email", () => {
    expect(validateContactField("fullName", "   ")).toBe("required");
    expect(validateContactField("fullName", "A")).toBe("tooShort");
    expect(validateContactField("fullName", "A".repeat(101))).toBe("tooLong");
    expect(validateContactField("email", "not-an-email")).toBe("invalid");
    expect(validateContactField("email", `${"a".repeat(250)}@b.az`)).toBe("invalid");
    expect(validateContactField("subject", "Hi")).toBe("tooShort");
    expect(validateContactField("message", "short")).toBe("tooShort");
    expect(validateContactField("message", "x".repeat(5001))).toBe("tooLong");
  });

  it("trims and removes line breaks from the subject like the server", () => {
    expect(normalizeContact({ fullName: " Ad ", email: " a@b.az ", subject: "Bir\r\niki", message: " m " })).toEqual({
      fullName: "Ad",
      email: "a@b.az",
      subject: "Bir iki",
      message: "m",
    });
  });

  it("reads server error codes and ignores unknown fields", () => {
    expect(
      parseServerErrors({ errors: [{ field: "subject", code: "subject.tooLong" }, { field: "website", code: "x" }, { field: "fullName", code: "fullName.min" }] }),
    ).toEqual({ subject: "tooLong", fullName: "invalid" });
    expect(parseServerErrors(null)).toEqual({});
  });
});
