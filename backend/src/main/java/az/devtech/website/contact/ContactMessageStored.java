package az.devtech.website.contact;

/** Published inside the saving transaction; the notification is sent only after it commits. */
public record ContactMessageStored(long messageId) {
}
