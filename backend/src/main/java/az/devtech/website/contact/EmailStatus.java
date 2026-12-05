package az.devtech.website.contact;

/** Delivery state of the team notification for a contact message ({@code contact_message.email_status}). */
public enum EmailStatus {
    /** Stored; the notification has not been attempted yet (or email is not configured). */
    PENDING,
    /** The notification was handed to the SMTP server. */
    SENT,
    /** The last attempt failed; the retry job tries again until the attempt limit. */
    FAILED
}
