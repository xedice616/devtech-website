package az.devtech.website.contact;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

/** Normalisation and Bean Validation rules of the contact request (no Spring context). */
class ContactRequestTest {

    private static ValidatorFactory factory;
    private static Validator validator;

    @BeforeAll
    static void setUp() {
        factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @AfterAll
    static void tearDown() {
        factory.close();
    }

    static ContactRequest valid() {
        return new ContactRequest("Aysel Məmmədova", "aysel@example.com", "Backend track", "Salam! Bir sualım var.", "az", "");
    }

    /** field → constraint annotation name, e.g. {@code email → Email}. */
    private static Map<String, String> violations(ContactRequest request) {
        Set<ConstraintViolation<ContactRequest>> found = validator.validate(request);
        return found.stream().collect(Collectors.toMap(
                v -> v.getPropertyPath().toString(),
                v -> v.getConstraintDescriptor().getAnnotation().annotationType().getSimpleName(),
                (a, b) -> a + "," + b));
    }

    @Test
    void validRequestHasNoViolations() {
        assertThat(violations(valid())).isEmpty();
    }

    @Test
    void trimsFieldsAndFlattensSubjectLineBreaks() {
        ContactRequest request = new ContactRequest("  Aysel  ", " a@example.com ", " Line one\r\nBcc: x@example.com\n ",
                "  Message text here  ", " en ", null);

        assertThat(request.fullName()).isEqualTo("Aysel");
        assertThat(request.email()).isEqualTo("a@example.com");
        assertThat(request.subject()).isEqualTo("Line one Bcc: x@example.com").doesNotContain("\r", "\n");
        assertThat(request.message()).isEqualTo("Message text here");
        assertThat(request.locale()).isEqualTo("en");
    }

    @Test
    void keepsLineBreaksInsideTheMessage() {
        ContactRequest request = new ContactRequest("Aysel", "a@example.com", "Subject", "First line\nSecond line", "az", "");
        assertThat(request.message()).isEqualTo("First line\nSecond line");
    }

    @Test
    void missingAndBlankFieldsAreRequired() {
        ContactRequest request = new ContactRequest(null, "   ", "", null, null, null);
        assertThat(violations(request)).containsOnlyKeys("fullName", "email", "subject", "message", "locale")
                .allSatisfy((field, constraint) -> assertThat(constraint).contains("NotBlank"));
    }

    @Test
    void enforcesLengthLimitsAfterTrimming() {
        ContactRequest request = new ContactRequest(" A ", "a@example.com", "Hi", "too short", "az", "");
        assertThat(violations(request)).containsOnlyKeys("fullName", "subject", "message")
                .allSatisfy((field, constraint) -> assertThat(constraint).isEqualTo("Size"));

        ContactRequest tooLong = new ContactRequest("x".repeat(101), "a@example.com", "s".repeat(151), "m".repeat(5001), "az", "");
        assertThat(violations(tooLong)).containsOnlyKeys("fullName", "subject", "message");

        ContactRequest atLimits = new ContactRequest("x".repeat(100), "a@example.com", "s".repeat(150), "m".repeat(5000), "az", "");
        assertThat(violations(atLimits)).isEmpty();
    }

    @Test
    void rejectsMalformedAndOverlongEmail() {
        assertThat(violations(new ContactRequest("Aysel", "not-an-email", "Subject", "Long enough text", "az", "")))
                .containsEntry("email", "Email");
        assertThat(violations(new ContactRequest("Aysel", "user@localhost", "Subject", "Long enough text", "az", "")))
                .containsEntry("email", "Email");
        String overlong = "a".repeat(250) + "@example.com";
        assertThat(violations(new ContactRequest("Aysel", overlong, "Subject", "Long enough text", "az", "")))
                .containsKey("email");
    }

    @Test
    void acceptsOnlySupportedLocales() {
        assertThat(violations(new ContactRequest("Aysel", "a@example.com", "Subject", "Long enough text", "ru", "")))
                .containsEntry("locale", "Pattern");
        assertThat(violations(new ContactRequest("Aysel", "a@example.com", "Subject", "Long enough text", "en", "")))
                .isEmpty();
    }

    @Test
    void honeypotDetection() {
        assertThat(valid().isBot()).isFalse();
        assertThat(new ContactRequest("A", "b", "c", "d", "az", null).isBot()).isFalse();
        assertThat(new ContactRequest("A", "b", "c", "d", "az", "  ").isBot()).isFalse();
        assertThat(new ContactRequest("A", "b", "c", "d", "az", "http://spam.example").isBot()).isTrue();
    }
}
