package az.devtech.website.contact;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Per-client limit for contact submissions: {@value #SHORT_LIMIT} per 10 minutes and {@value #DAILY_LIMIT} per
 * day (docs/API.md). Sliding windows kept in memory — correct for the single backend instance of V1; several
 * instances would need a shared store.
 *
 * <p>Written in-house instead of adding Bucket4j (named in ARCHITECTURE §11): two fixed limits on one endpoint
 * are a few lines and do not justify a new dependency.
 */
@Component
public class ContactRateLimiter {

    static final int SHORT_LIMIT = 3;
    static final Duration SHORT_WINDOW = Duration.ofMinutes(10);
    static final int DAILY_LIMIT = 10;
    static final Duration DAILY_WINDOW = Duration.ofDays(1);

    private final Map<String, Deque<Instant>> attempts = new ConcurrentHashMap<>();
    private final Clock clock;

    public ContactRateLimiter(Clock clock) {
        this.clock = clock;
    }

    /**
     * Records an attempt for {@code client} if it is within the limits.
     *
     * @return empty when allowed; otherwise how long the client has to wait (for {@code Retry-After})
     */
    public Optional<Duration> tryAcquire(String client) {
        Instant now = clock.instant();
        Deque<Instant> history = attempts.computeIfAbsent(client, key -> new ArrayDeque<>());
        synchronized (history) {
            while (!history.isEmpty() && !history.peekFirst().isAfter(now.minus(DAILY_WINDOW))) {
                history.pollFirst();
            }
            if (history.size() >= DAILY_LIMIT) {
                return Optional.of(Duration.between(now, history.peekFirst().plus(DAILY_WINDOW)));
            }
            Instant shortStart = now.minus(SHORT_WINDOW);
            long recent = history.stream().filter(time -> time.isAfter(shortStart)).count();
            if (recent >= SHORT_LIMIT) {
                Instant oldestRecent = history.stream().filter(time -> time.isAfter(shortStart)).findFirst().orElseThrow();
                return Optional.of(Duration.between(now, oldestRecent.plus(SHORT_WINDOW)));
            }
            history.addLast(now);
            return Optional.empty();
        }
    }

    /** Drops clients without attempts in the last day, so memory stays bounded. */
    @Scheduled(fixedDelay = 1, timeUnit = java.util.concurrent.TimeUnit.HOURS)
    void evictIdleClients() {
        Instant cutoff = clock.instant().minus(DAILY_WINDOW);
        attempts.entrySet().removeIf(entry -> {
            synchronized (entry.getValue()) {
                Instant last = entry.getValue().peekLast();
                return last == null || !last.isAfter(cutoff);
            }
        });
    }

    int trackedClients() {
        return attempts.size();
    }
}
