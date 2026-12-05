package az.devtech.website.contact;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;

public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {

    /**
     * Messages whose notification still has to be (re)sent: not delivered, under the attempt limit, and older than
     * {@code createdBefore} (so a brand-new message is left to its own immediate send). Uses the partial index
     * {@code ix_contact_message_undelivered}.
     */
    @Query("""
            SELECT m FROM ContactMessage m
            WHERE m.emailStatus <> az.devtech.website.contact.EmailStatus.SENT
              AND m.emailAttempts < :maxAttempts
              AND m.createdAt < :createdBefore
            ORDER BY m.createdAt
            """)
    List<ContactMessage> findUndelivered(int maxAttempts, Instant createdBefore, Limit limit);
}
