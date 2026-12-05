package az.devtech.website.contact;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThat;

class ContactRateLimiterTest {

    /** A clock the test moves forward by hand. */
    static final class MutableClock extends Clock {
        private Instant now = Instant.parse("2026-12-05T10:00:00Z");

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }

    private final MutableClock clock = new MutableClock();
    private final ContactRateLimiter limiter = new ContactRateLimiter(clock);

    @Test
    void allowsThreeIn10MinutesThenReportsTheWait() {
        assertThat(limiter.tryAcquire("1.1.1.1")).isEmpty();
        clock.advance(Duration.ofMinutes(1));
        assertThat(limiter.tryAcquire("1.1.1.1")).isEmpty();
        clock.advance(Duration.ofMinutes(1));
        assertThat(limiter.tryAcquire("1.1.1.1")).isEmpty();

        clock.advance(Duration.ofMinutes(1));
        assertThat(limiter.tryAcquire("1.1.1.1")).contains(Duration.ofMinutes(7));
    }

    @Test
    void windowSlides() {
        for (int i = 0; i < 3; i++) {
            assertThat(limiter.tryAcquire("1.1.1.1")).isEmpty();
        }
        clock.advance(Duration.ofMinutes(10));
        assertThat(limiter.tryAcquire("1.1.1.1")).isEmpty();
    }

    @Test
    void clientsAreIndependent() {
        for (int i = 0; i < 3; i++) {
            limiter.tryAcquire("1.1.1.1");
        }
        assertThat(limiter.tryAcquire("1.1.1.1")).isPresent();
        assertThat(limiter.tryAcquire("2.2.2.2")).isEmpty();
    }

    @Test
    void rejectedAttemptsDoNotExtendTheBlock() {
        for (int i = 0; i < 3; i++) {
            limiter.tryAcquire("1.1.1.1");
        }
        for (int i = 0; i < 5; i++) {
            assertThat(limiter.tryAcquire("1.1.1.1")).isPresent();
        }
        clock.advance(Duration.ofMinutes(10));
        assertThat(limiter.tryAcquire("1.1.1.1")).isEmpty();
    }

    @Test
    void allowsTenPerDay() {
        for (int i = 0; i < 10; i++) {
            assertThat(limiter.tryAcquire("1.1.1.1")).as("attempt %d", i + 1).isEmpty();
            clock.advance(Duration.ofMinutes(11));
        }
        // 10 accepted within 110 minutes: the 11th waits until the first leaves the 24-hour window.
        assertThat(limiter.tryAcquire("1.1.1.1")).contains(Duration.ofDays(1).minus(Duration.ofMinutes(110)));

        clock.advance(Duration.ofDays(1).minus(Duration.ofMinutes(110)));
        assertThat(limiter.tryAcquire("1.1.1.1")).isEmpty();
    }

    @Test
    void evictsIdleClients() {
        limiter.tryAcquire("1.1.1.1");
        clock.advance(Duration.ofHours(12));
        limiter.tryAcquire("2.2.2.2");
        clock.advance(Duration.ofHours(13));

        limiter.evictIdleClients();

        assertThat(limiter.trackedClients()).isEqualTo(1);
    }
}
