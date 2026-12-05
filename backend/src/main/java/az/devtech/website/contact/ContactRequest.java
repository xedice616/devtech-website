package az.devtech.website.contact;

import az.devtech.website.common.validation.CodePointLength;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/**
 * Body of {@code POST /api/v1/contact} (docs/API.md "Contact endpoint").
 *
 * <p>Values are normalised on construction, before validation: every field is trimmed and line breaks in the subject
 * become spaces (so it can never inject an email header). The limits match the {@code contact_message} CHECK
 * constraints in V1__schema.sql and the frontend rules ({@code frontend/src/lib/validation/contact.ts}). Lengths are
 * counted in Unicode code points ({@link CodePointLength}), exactly like PostgreSQL's {@code char_length()}.
 *
 * @param website honeypot field: hidden from people, so anything in it means the sender is a bot
 */
@Schema(description = "A message from the website contact form")
public record ContactRequest(
        @NotBlank @CodePointLength(min = 2, max = 100)
        @Schema(example = "Aysel Məmmədova", minLength = 2, maxLength = 100)
        String fullName,

        @NotBlank @CodePointLength(max = 254) @Email(regexp = ".+@.+\\..+")
        @Schema(example = "visitor@example.com", maxLength = 254)
        String email,

        @NotBlank @CodePointLength(min = 3, max = 150)
        @Schema(example = "Question about the backend track", minLength = 3, maxLength = 150)
        String subject,

        @NotBlank @CodePointLength(min = 10, max = 5000)
        @Schema(minLength = 10, maxLength = 5000)
        String message,

        @NotBlank @Pattern(regexp = "az|en")
        @Schema(allowableValues = {"az", "en"}, description = "Language the visitor used the site in")
        String locale,

        @Schema(description = "Honeypot — must be empty", example = "")
        String website) {

    public ContactRequest {
        fullName = trim(fullName);
        email = trim(email);
        subject = subject == null ? null : subject.replaceAll("[\\r\\n]+", " ").strip();
        message = trim(message);
        locale = trim(locale);
    }

    /** True when the honeypot was filled in. */
    boolean isBot() {
        return website != null && !website.isBlank();
    }

    private static String trim(String value) {
        return value == null ? null : value.strip();
    }
}
