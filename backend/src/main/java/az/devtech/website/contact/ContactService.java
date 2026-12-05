package az.devtech.website.contact;

import az.devtech.website.common.web.RequestValidationException;
import jakarta.validation.Validator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.DirectFieldBindingResult;
import org.springframework.validation.Errors;
import org.springframework.validation.beanvalidation.SpringValidatorAdapter;

import java.time.Clock;

/**
 * Accepts contact form submissions (ARCHITECTURE §11): honeypot → validation → store as {@code PENDING} → after
 * commit, the team notification is sent asynchronously ({@link ContactNotifier}).
 *
 * <p>Logs never contain the visitor's name, email or text — only the message id and language.
 */
@Service
public class ContactService {

    private static final Logger log = LoggerFactory.getLogger(ContactService.class);

    private final ContactMessageRepository repository;
    private final SpringValidatorAdapter validator;
    private final IpHasher ipHasher;
    private final ApplicationEventPublisher events;
    private final Clock clock;

    public ContactService(ContactMessageRepository repository, Validator validator, IpHasher ipHasher,
                          ApplicationEventPublisher events, Clock clock) {
        this.repository = repository;
        this.validator = new SpringValidatorAdapter(validator);
        this.ipHasher = ipHasher;
        this.events = events;
        this.clock = clock;
    }

    /**
     * @return {@code true} when the message was stored; {@code false} when it was silently discarded (honeypot).
     *         Both are answered with {@code 202}, so a bot cannot tell the difference.
     * @throws RequestValidationException when a field is invalid
     */
    @Transactional
    public boolean submit(ContactRequest request, String clientIp) {
        if (request.isBot()) {
            log.info("Contact message discarded: honeypot field was filled");
            return false;
        }
        Errors errors = new DirectFieldBindingResult(request, "contactRequest");
        validator.validate(request, errors);
        if (errors.hasErrors()) {
            throw new RequestValidationException(errors);
        }
        ContactMessage saved = repository.save(ContactMessage.from(request, ipHasher.hash(clientIp), clock.instant()));
        events.publishEvent(new ContactMessageStored(saved.getId()));
        log.info("Contact message {} stored (locale={})", saved.getId(), saved.getLocale());
        return true;
    }
}
