package az.devtech.website.common.web;

import org.springframework.validation.Errors;

/**
 * Thrown when a request body is validated programmatically (instead of with {@code @Valid}), e.g. because other
 * checks must run first. Rendered exactly like {@code @Valid} failures: {@code 400} with {@code errors: [{field, code}]}.
 */
public class RequestValidationException extends RuntimeException {

    private final transient Errors errors;

    public RequestValidationException(Errors errors) {
        super("Request validation failed: " + errors.getErrorCount() + " error(s)");
        this.errors = errors;
    }

    public Errors getErrors() {
        return errors;
    }
}
