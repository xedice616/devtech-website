package az.devtech.website.contact;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * A stored contact form submission ({@code contact_message}, created in V1__schema.sql).
 * It is saved before any email attempt, so a message is never lost when SMTP is down.
 */
@Entity
@Table(name = "contact_message")
public class ContactMessage {

    /** Longest {@code last_error} kept; SMTP errors can be long and are only a diagnostic hint. */
    static final int MAX_ERROR_LENGTH = 500;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false)
    private String message;

    @Column(nullable = false)
    private String locale;

    @Column(name = "ip_hash")
    private String ipHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "email_status", nullable = false)
    private EmailStatus emailStatus = EmailStatus.PENDING;

    @Column(name = "email_attempts", nullable = false)
    private int emailAttempts;

    @Column(name = "last_error")
    private String lastError;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "sent_at")
    private Instant sentAt;

    protected ContactMessage() {
    }

    static ContactMessage from(ContactRequest request, String ipHash, Instant now) {
        ContactMessage message = new ContactMessage();
        message.fullName = request.fullName();
        message.email = request.email();
        message.subject = request.subject();
        message.message = request.message();
        message.locale = request.locale();
        message.ipHash = ipHash;
        message.createdAt = now;
        return message;
    }

    void markSent(Instant now) {
        emailAttempts++;
        emailStatus = EmailStatus.SENT;
        sentAt = now;
        lastError = null;
    }

    void markFailed(String error) {
        emailAttempts++;
        emailStatus = EmailStatus.FAILED;
        lastError = error == null ? null : error.substring(0, Math.min(error.length(), MAX_ERROR_LENGTH));
    }

    public Long getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getSubject() {
        return subject;
    }

    public String getMessage() {
        return message;
    }

    public String getLocale() {
        return locale;
    }

    public String getIpHash() {
        return ipHash;
    }

    public EmailStatus getEmailStatus() {
        return emailStatus;
    }

    public int getEmailAttempts() {
        return emailAttempts;
    }

    public String getLastError() {
        return lastError;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getSentAt() {
        return sentAt;
    }
}
