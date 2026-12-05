package az.devtech.website.contact;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

/**
 * Builds and sends the plain-text team notification (ARCHITECTURE §11): to {@code DEVTECH_CONTACT_RECIPIENT_EMAIL},
 * from {@code DEVTECH_CONTACT_FROM_EMAIL}, {@code Reply-To} = the visitor. The visitor never receives an email, so
 * the form cannot be abused to send mail to arbitrary addresses.
 */
@Component
public class ContactMailer {

    private static final DateTimeFormatter RECEIVED = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm 'UTC'")
            .withZone(ZoneOffset.UTC);

    private final ObjectProvider<JavaMailSender> mailSender;
    private final ContactProperties properties;

    public ContactMailer(ObjectProvider<JavaMailSender> mailSender, ContactProperties properties) {
        this.mailSender = mailSender;
        this.properties = properties;
    }

    /** True when addresses are configured and a mail sender exists ({@code spring.mail.host} is set). */
    public boolean isEnabled() {
        return properties.notificationsEnabled() && mailSender.getIfAvailable() != null;
    }

    /** @throws MailException when the SMTP server rejects or cannot be reached */
    public void send(ContactMessage message) {
        mailSender.getObject().send(build(message));
    }

    SimpleMailMessage build(ContactMessage message) {
        SimpleMailMessage mail = new SimpleMailMessage();
        mail.setTo(properties.recipientEmail());
        mail.setFrom(properties.fromEmail());
        mail.setReplyTo(message.getEmail());
        mail.setSubject("[DevTech] " + message.getSubject());
        mail.setText("""
                New message from the DevTech website contact form.

                Name:     %s
                Email:    %s
                Language: %s
                Received: %s
                Subject:  %s

                %s

                --
                Reply to this email to answer the sender (Reply-To is their address).
                Message id: %d
                """.formatted(
                message.getFullName(), message.getEmail(), message.getLocale(),
                RECEIVED.format(message.getCreatedAt()), message.getSubject(), message.getMessage(), message.getId()));
        return mail;
    }
}
