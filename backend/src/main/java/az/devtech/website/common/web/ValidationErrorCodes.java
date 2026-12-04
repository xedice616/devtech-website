package az.devtech.website.common.web;

import jakarta.validation.ConstraintViolation;
import org.springframework.validation.FieldError;

import java.util.Map;

/**
 * Maps Bean Validation failures to stable, language-neutral error codes of the form {@code <field>.<reason>}.
 *
 * <ul>
 *   <li>{@code NotBlank}, {@code NotNull}, {@code NotEmpty} → {@code required}</li>
 *   <li>{@code Email}, {@code Pattern} → {@code invalid}</li>
 *   <li>{@code Size} → {@code tooShort} / {@code tooLong}</li>
 *   <li>anything else → the constraint name with a lowercase first letter (e.g. {@code Min} → {@code min})</li>
 * </ul>
 */
final class ValidationErrorCodes {

    private ValidationErrorCodes() {
    }

    static String codeFor(FieldError error) {
        return error.getField() + "." + reasonFor(error);
    }

    static String invalid(String field) {
        return field + ".invalid";
    }

    private static String reasonFor(FieldError error) {
        String constraint = error.getCode();
        if (constraint == null) {
            return "invalid";
        }
        return switch (constraint) {
            case "NotBlank", "NotNull", "NotEmpty" -> "required";
            case "Email", "Pattern" -> "invalid";
            case "Size" -> sizeReason(error);
            default -> Character.toLowerCase(constraint.charAt(0)) + constraint.substring(1);
        };
    }

    private static String sizeReason(FieldError error) {
        Object rejected = error.getRejectedValue();
        if (rejected instanceof CharSequence text && error.contains(ConstraintViolation.class)) {
            Map<String, Object> attributes = error.unwrap(ConstraintViolation.class)
                    .getConstraintDescriptor().getAttributes();
            if (attributes.get("min") instanceof Integer min && text.length() < min) {
                return "tooShort";
            }
            return "tooLong";
        }
        return "size";
    }
}
