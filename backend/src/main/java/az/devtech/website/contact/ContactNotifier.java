package az.devtech.website.contact;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.Limit;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.time.Clock;
import java.time.Duration;
import java.util.concurrent.TimeUnit;

/**
 * Sends team notifications: right after a message is committed (asynchronously, so the visitor's {@code 202} never
 * waits for SMTP), and every 10 minutes for messages that are still PENDING or FAILED (max
 * {@value ContactDelivery#MAX_ATTEMPTS} attempts). When email is not configured, nothing is sent and messages stay
 * PENDING in the database, ready to be delivered once it is.
 */
@Component
public class ContactNotifier {

    /** A fresh message is left to its immediate send for this long before the retry job picks it up. */
    static final Duration RETRY_GRACE = Duration.ofMinutes(2);
    static final int RETRY_BATCH = 50;

    private static final Logger log = LoggerFactory.getLogger(ContactNotifier.class);

    private final ContactMessageRepository repository;
    private final ContactDelivery delivery;
    private final ContactMailer mailer;
    private final Clock clock;

    public ContactNotifier(ContactMessageRepository repository, ContactDelivery delivery, ContactMailer mailer,
                           Clock clock) {
        this.repository = repository;
        this.delivery = delivery;
        this.mailer = mailer;
        this.clock = clock;
    }

    @EventListener(ApplicationReadyEvent.class)
    void reportConfiguration() {
        if (!mailer.isEnabled()) {
            log.warn("Contact notifications are disabled: set DEVTECH_CONTACT_RECIPIENT_EMAIL, "
                    + "DEVTECH_CONTACT_FROM_EMAIL and DEVTECH_MAIL_HOST. Messages are stored as PENDING.");
        }
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    void onStored(ContactMessageStored event) {
        if (mailer.isEnabled()) {
            delivery.deliver(event.messageId());
        }
    }

    @Scheduled(initialDelay = 1, fixedDelay = 10, timeUnit = TimeUnit.MINUTES)
    void retryUndelivered() {
        if (!mailer.isEnabled()) {
            return;
        }
        var pending = repository.findUndelivered(
                ContactDelivery.MAX_ATTEMPTS, clock.instant().minus(RETRY_GRACE), Limit.of(RETRY_BATCH));
        if (!pending.isEmpty()) {
            log.info("Retrying {} undelivered contact notification(s)", pending.size());
        }
        pending.forEach(message -> delivery.deliver(message.getId()));
    }
}
