package az.devtech.website.contact;

import az.devtech.website.AbstractIntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Limit;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.function.Supplier;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Notification flow with real PostgreSQL and a mocked SMTP sender: the message is committed first, then sent
 * asynchronously; failures are recorded for the retry job, whose query is checked against the real schema.
 */
@TestPropertySource(properties = {
        "devtech.contact.recipient-email=team@example.com",
        "devtech.contact.from-email=no-reply@example.com"
})
class ContactNotificationIntegrationTest extends AbstractIntegrationTest {

    @Autowired
    private ContactService service;

    @Autowired
    private ContactMessageRepository repository;

    @Autowired
    private ContactNotifier notifier;

    @MockitoBean
    private JavaMailSender mailSender;

    @Autowired
    private MockMvc mvc;

    @BeforeEach
    void clean() {
        repository.deleteAll();
        reset(mailSender);
    }

    private ContactMessage onlyMessage() {
        List<ContactMessage> all = repository.findAll();
        assertThat(all).hasSize(1);
        return all.getFirst();
    }

    private static void await(Supplier<Boolean> condition) throws InterruptedException {
        Instant deadline = Instant.now().plusSeconds(10);
        while (!condition.get()) {
            assertThat(Instant.now()).as("condition not met in time").isBefore(deadline);
            Thread.sleep(50);
        }
    }

    @Test
    void storedMessageIsSentAfterCommit() throws Exception {
        service.submit(ContactRequestTest.valid(), "203.0.113.50");

        verify(mailSender, timeout(10_000)).send(any(SimpleMailMessage.class));
        await(() -> onlyMessage().getEmailStatus() == EmailStatus.SENT);
        ContactMessage message = onlyMessage();
        assertThat(message.getEmailAttempts()).isEqualTo(1);
        assertThat(message.getSentAt()).isNotNull();
    }

    @Test
    void smtpFailureIsRecordedAndTheMessageIsKept() throws Exception {
        doThrow(new MailSendException("Connection refused")).when(mailSender).send(any(SimpleMailMessage.class));

        service.submit(ContactRequestTest.valid(), "203.0.113.51");

        await(() -> onlyMessage().getEmailStatus() == EmailStatus.FAILED);
        ContactMessage message = onlyMessage();
        assertThat(message.getEmailAttempts()).isEqualTo(1);
        assertThat(message.getLastError()).contains("Connection refused");
        assertThat(message.getSentAt()).isNull();

        // An SMTP outage never makes the backend unhealthy: the message is stored and will be retried.
        mvc.perform(get("/actuator/health/readiness")).andExpect(status().isOk());
        mvc.perform(get("/actuator/health")).andExpect(status().isOk());
    }

    @Test
    void retryQueryPicksOnlyUndeliveredMessagesUnderTheLimit() {
        Instant old = Instant.now().minus(Duration.ofHours(1));
        ContactMessage pending = repository.save(ContactMessage.from(ContactRequestTest.valid(), null, old));
        ContactMessage failedOnce = ContactMessage.from(ContactRequestTest.valid(), null, old.plusSeconds(1));
        failedOnce.markFailed("down");
        failedOnce = repository.save(failedOnce);
        ContactMessage exhausted = ContactMessage.from(ContactRequestTest.valid(), null, old);
        for (int i = 0; i < ContactDelivery.MAX_ATTEMPTS; i++) {
            exhausted.markFailed("down");
        }
        repository.save(exhausted);
        ContactMessage sent = ContactMessage.from(ContactRequestTest.valid(), null, old);
        sent.markSent(old);
        repository.save(sent);
        repository.save(ContactMessage.from(ContactRequestTest.valid(), null, Instant.now())); // too fresh

        List<ContactMessage> due = repository.findUndelivered(
                ContactDelivery.MAX_ATTEMPTS, Instant.now().minus(ContactNotifier.RETRY_GRACE), Limit.of(10));

        assertThat(due).extracting(ContactMessage::getId).containsExactly(pending.getId(), failedOnce.getId());
    }

    @Test
    void retryJobDeliversDueMessages() {
        ContactMessage failed = ContactMessage.from(ContactRequestTest.valid(), null, Instant.now().minus(Duration.ofHours(1)));
        failed.markFailed("down");
        long id = repository.save(failed).getId();

        notifier.retryUndelivered();

        verify(mailSender).send(any(SimpleMailMessage.class));
        ContactMessage after = repository.findById(id).orElseThrow();
        assertThat(after.getEmailStatus()).isEqualTo(EmailStatus.SENT);
        assertThat(after.getEmailAttempts()).isEqualTo(2);
    }
}
