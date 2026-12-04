package az.devtech.website.common.web;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import java.time.Duration;

/** Response helpers for the public, read-only content endpoints. */
public final class ContentResponses {

    /** Content responses may be cached by browsers and shared caches for 5 minutes (ARCHITECTURE §6). */
    public static final Duration MAX_AGE = Duration.ofMinutes(5);

    private ContentResponses() {
    }

    public static <T> ResponseEntity<T> ok(T body) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(MAX_AGE).cachePublic())
                .body(body);
    }
}
