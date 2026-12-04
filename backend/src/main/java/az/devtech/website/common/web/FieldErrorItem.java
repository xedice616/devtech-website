package az.devtech.website.common.web;

/**
 * One field-level error in a validation problem response, e.g. {@code {"field":"email","code":"email.invalid"}}.
 * The frontend translates {@code code} into the visitor's language — the API never returns human-readable
 * validation text.
 */
public record FieldErrorItem(String field, String code) {
}
