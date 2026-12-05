package az.devtech.website.common.web;

import java.time.Duration;

/** Rendered as {@code 429 Too Many Requests} with a {@code Retry-After} header (whole seconds, rounded up). */
public class RateLimitExceededException extends RuntimeException {

    private final Duration retryAfter;

    public RateLimitExceededException(Duration retryAfter) {
        super("Rate limit exceeded");
        this.retryAfter = retryAfter;
    }

    public long retryAfterSeconds() {
        long millis = Math.max(0, retryAfter.toMillis());
        return Math.max(1, (millis + 999) / 1000);
    }
}
