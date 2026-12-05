package az.devtech.website.contact;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Mail content and the outcome bookkeeping of one delivery attempt (no Spring context, no SMTP). */
class ContactDeliveryTest {

    private static final Instant NOW = Instant.parse("2026-12-05T10:15:00Z");
    private final Clock clock = Clock.fixed(NOW, ZoneOffset.UTC);

    private final JavaMailSender sender = mock(JavaMailSender.class);
    private final ContactMessageRepository repository = mock(ContactMessageRepository.class);
    private final ContactProperties properties =
            new ContactProperties("team@example.com", "no-reply@example.com", "salt");

    @SuppressWarnings("unchecked")
    private final ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
    private final ContactMailer mailer = new ContactMailer(provider, properties);
    private final ContactDelivery delivery = new ContactDelivery(repository, mailer, clock);

    ContactDeliveryTest() {
        when(provider.getIfAvailable()).thenReturn(sender);
        when(provider.getObject()).thenReturn(sender);
    }

    private ContactMessage stored(long id) {
        ContactMessage message = ContactMessage.from(
                new ContactRequest("Aysel", "aysel@example.com", "Backend track", "Salam!\nBir sualım var.", "az", ""),
                null, NOW.minusSeconds(60));
        ReflectionTestUtils.setField(message, "id", id);
        when(repository.findById(id)).thenReturn(Optional.of(message));
        return message;
    }

    @Test
    void notificationGoesToTheTeamWithReplyToTheVisitor() {
        SimpleMailMessage mail = mailer.build(stored(7));

        assertThat(mail.getTo()).containsExactly("team@example.com");
        assertThat(mail.getFrom()).isEqualTo("no-reply@example.com");
        assertThat(mail.getReplyTo()).isEqualTo("aysel@example.com");
        assertThat(mail.getSubject()).isEqualTo("[DevTech] Backend track");
        assertThat(mail.getText()).contains("Aysel", "aysel@example.com", "Language: az", "2026-12-05 10:14 UTC",
                "Salam!\nBir sualım var.", "Message id: 7");
    }

    @Test
    void successfulSendMarksTheMessageSent() {
        ContactMessage message = stored(1);

        delivery.deliver(1);

        verify(sender).send(any(SimpleMailMessage.class));
        assertThat(message.getEmailStatus()).isEqualTo(EmailStatus.SENT);
        assertThat(message.getEmailAttempts()).isEqualTo(1);
        assertThat(message.getSentAt()).isEqualTo(NOW);
        assertThat(message.getLastError()).isNull();
    }

    @Test
    void smtpFailureIsRecordedNotThrown() {
        ContactMessage message = stored(2);
        doThrow(new MailSendException("Connection refused: " + "x".repeat(1000))).when(sender).send(any(SimpleMailMessage.class));

        delivery.deliver(2);

        assertThat(message.getEmailStatus()).isEqualTo(EmailStatus.FAILED);
        assertThat(message.getEmailAttempts()).isEqualTo(1);
        assertThat(message.getSentAt()).isNull();
        assertThat(message.getLastError()).startsWith("MailSendException: Connection refused")
                .hasSize(ContactMessage.MAX_ERROR_LENGTH);
    }

    @Test
    void sentMessagesAndExhaustedRetriesAreSkipped() {
        ContactMessage sent = stored(3);
        sent.markSent(NOW);
        ContactMessage exhausted = stored(4);
        for (int i = 0; i < ContactDelivery.MAX_ATTEMPTS; i++) {
            exhausted.markFailed("down");
        }

        delivery.deliver(3);
        delivery.deliver(4);
        delivery.deliver(99);

        verify(sender, never()).send(any(SimpleMailMessage.class));
    }

    @Test
    void disabledWithoutAddressesOrMailSender() {
        assertThat(mailer.isEnabled()).isTrue();
        assertThat(new ContactMailer(provider, new ContactProperties("", "no-reply@example.com", null)).isEnabled()).isFalse();
        assertThat(new ContactMailer(provider, new ContactProperties("team@example.com", " ", null)).isEnabled()).isFalse();

        @SuppressWarnings("unchecked")
        ObjectProvider<JavaMailSender> none = mock(ObjectProvider.class);
        assertThat(new ContactMailer(none, properties).isEnabled()).isFalse();
    }
}
