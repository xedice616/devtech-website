package az.devtech.website.contact;

import az.devtech.website.common.web.RequestValidationException;
import jakarta.validation.Validation;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.validation.FieldError;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class ContactServiceTest {

    private static final Instant NOW = Instant.parse("2026-12-05T10:00:00Z");

    private final ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
    private final ContactMessageRepository repository = mock(ContactMessageRepository.class);
    private final ApplicationEventPublisher events = mock(ApplicationEventPublisher.class);
    private final ContactService service = new ContactService(repository, factory.getValidator(),
            new IpHasher(new ContactProperties(null, null, "salt")), events, Clock.fixed(NOW, ZoneOffset.UTC));

    @AfterEach
    void close() {
        factory.close();
    }

    @Test
    void storesAValidMessageAsPendingAndAnnouncesIt() {
        when(repository.save(any(ContactMessage.class))).thenAnswer(invocation -> {
            ContactMessage message = invocation.getArgument(0);
            ReflectionTestUtils.setField(message, "id", 42L);
            return message;
        });

        boolean stored = service.submit(ContactRequestTest.valid(), "203.0.113.7");

        assertThat(stored).isTrue();
        ArgumentCaptor<ContactMessage> saved = ArgumentCaptor.forClass(ContactMessage.class);
        verify(repository).save(saved.capture());
        ContactMessage message = saved.getValue();
        assertThat(message.getFullName()).isEqualTo("Aysel Məmmədova");
        assertThat(message.getLocale()).isEqualTo("az");
        assertThat(message.getEmailStatus()).isEqualTo(EmailStatus.PENDING);
        assertThat(message.getEmailAttempts()).isZero();
        assertThat(message.getCreatedAt()).isEqualTo(NOW);
        assertThat(message.getIpHash()).hasSize(64).isNotEqualTo("203.0.113.7");
        verify(events).publishEvent(new ContactMessageStored(42L));
    }

    @Test
    void honeypotIsDiscardedSilentlyBeforeValidation() {
        ContactRequest bot = new ContactRequest("", "bad", "", "", "xx", "http://spam.example");

        assertThat(service.submit(bot, "203.0.113.7")).isFalse();

        verifyNoInteractions(repository, events);
    }

    @Test
    void invalidFieldsAreReportedAndNothingIsStored() {
        ContactRequest invalid = new ContactRequest("A", "not-an-email", "Hi", "short", "az", "");

        assertThatThrownBy(() -> service.submit(invalid, "203.0.113.7"))
                .isInstanceOfSatisfying(RequestValidationException.class, ex -> assertThat(
                        ex.getErrors().getFieldErrors().stream().map(FieldError::getField))
                        .containsExactlyInAnyOrder("fullName", "email", "subject", "message"));

        verifyNoInteractions(repository, events);
    }
}
