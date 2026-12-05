package az.devtech.website.contact;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.MailException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;

/** One notification attempt for one stored message, recording the outcome on the row. */
@Service
public class ContactDelivery {

    /** After this many failed attempts the retry job gives up; the message stays in the database as FAILED. */
    static final int MAX_ATTEMPTS = 5;

    private static final Logger log = LoggerFactory.getLogger(ContactDelivery.class);

    private final ContactMessageRepository repository;
    private final ContactMailer mailer;
    private final Clock clock;

    public ContactDelivery(ContactMessageRepository repository, ContactMailer mailer, Clock clock) {
        this.repository = repository;
        this.mailer = mailer;
        this.clock = clock;
    }

    @Transactional
    public void deliver(long messageId) {
        repository.findById(messageId)
                .filter(message -> message.getEmailStatus() != EmailStatus.SENT)
                .filter(message -> message.getEmailAttempts() < MAX_ATTEMPTS)
                .ifPresent(this::attempt);
    }

    private void attempt(ContactMessage message) {
        try {
            mailer.send(message);
            message.markSent(clock.instant());
            log.info("Contact message {} notification sent", message.getId());
        } catch (MailException e) {
            message.markFailed(e.getClass().getSimpleName() + ": " + e.getMessage());
            log.warn("Contact message {} notification failed (attempt {}/{}): {}",
                    message.getId(), message.getEmailAttempts(), MAX_ATTEMPTS, e.getMessage());
        }
    }
}
