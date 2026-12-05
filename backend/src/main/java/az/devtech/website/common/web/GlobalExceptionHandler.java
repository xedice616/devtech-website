package az.devtech.website.common.web;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.TypeMismatchException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Turns exceptions into RFC 9457 {@code application/problem+json} responses.
 *
 * <ul>
 *   <li>Request body validation → {@code 400} with {@code errors: [{field, code}]}.</li>
 *   <li>Programmatic validation ({@link RequestValidationException}) → the same {@code 400} format.</li>
 *   <li>Invalid request parameter (e.g. {@code ?lang=fr}) → {@code 400} with {@code <param>.invalid}.</li>
 *   <li>{@link RateLimitExceededException} → {@code 429} with {@code Retry-After}.</li>
 *   <li>Standard Spring MVC errors (404, 405, malformed JSON, …) → handled by the base class as problem details.</li>
 *   <li>Anything unexpected → {@code 500} with a generic message; details are logged, never returned.</li>
 * </ul>
 */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    static final String ERRORS_PROPERTY = "errors";

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {

        return ResponseEntity.badRequest().body(validationProblem(fieldErrors(ex.getBindingResult().getFieldErrors())));
    }

    @Override
    protected ResponseEntity<Object> handleTypeMismatch(
            TypeMismatchException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {

        String field = ex instanceof MethodArgumentTypeMismatchException mismatch
                ? mismatch.getName()
                : ex.getPropertyName();
        if (field == null) {
            return super.handleTypeMismatch(ex, headers, status, request);
        }
        List<FieldErrorItem> errors = List.of(new FieldErrorItem(field, ValidationErrorCodes.invalid(field)));
        return ResponseEntity.badRequest().body(validationProblem(errors));
    }

    @ExceptionHandler(RequestValidationException.class)
    public ResponseEntity<ProblemDetail> handleRequestValidation(RequestValidationException ex) {
        return ResponseEntity.badRequest().contentType(MediaType.APPLICATION_PROBLEM_JSON)
                .body(validationProblem(fieldErrors(ex.getErrors().getFieldErrors())));
    }

    @ExceptionHandler(RateLimitExceededException.class)
    public ResponseEntity<ProblemDetail> handleRateLimit(RateLimitExceededException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.TOO_MANY_REQUESTS, "Too many requests. Please try again later.");
        problem.setType(ProblemTypes.RATE_LIMITED);
        problem.setTitle("Too many requests");
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .header(HttpHeaders.RETRY_AFTER, String.valueOf(ex.retryAfterSeconds()))
                .contentType(MediaType.APPLICATION_PROBLEM_JSON)
                .body(problem);
    }

    @ExceptionHandler(Exception.class)
    public ProblemDetail handleUnexpected(Exception ex) {
        log.error("Unhandled exception", ex);
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.INTERNAL_SERVER_ERROR, "An unexpected error occurred.");
        problem.setType(ProblemTypes.INTERNAL_ERROR);
        problem.setTitle("Internal server error");
        return problem;
    }

    /**
     * One error per field: an empty value violates both {@code @NotBlank} and {@code @Size}, but the visitor should
     * read "required", not "too short". Bean Validation reports violations in no fixed order, so the code is chosen
     * by a fixed priority: {@code required} → {@code tooShort} → {@code tooLong} → {@code invalid} → others.
     */
    static List<FieldErrorItem> fieldErrors(List<FieldError> errors) {
        Map<String, FieldErrorItem> byField = new LinkedHashMap<>();
        for (FieldError error : errors) {
            FieldErrorItem item = new FieldErrorItem(error.getField(), ValidationErrorCodes.codeFor(error));
            byField.merge(item.field(), item, (kept, next) -> priority(next) < priority(kept) ? next : kept);
        }
        return List.copyOf(byField.values());
    }

    private static int priority(FieldErrorItem item) {
        String reason = item.code().substring(item.code().lastIndexOf('.') + 1);
        return switch (reason) {
            case "required" -> 0;
            case "tooShort" -> 1;
            case "tooLong" -> 2;
            case "invalid" -> 3;
            default -> 4;
        };
    }

    private static ProblemDetail validationProblem(List<FieldErrorItem> errors) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST, "The request contains invalid fields.");
        problem.setType(ProblemTypes.VALIDATION);
        problem.setTitle("Validation failed");
        problem.setProperty(ERRORS_PROPERTY, errors);
        return problem;
    }
}
