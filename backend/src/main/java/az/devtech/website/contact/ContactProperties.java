package az.devtech.website.contact;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * {@code devtech.contact.*} — bound from the {@code DEVTECH_CONTACT_*} and {@code DEVTECH_IP_HASH_SALT}
 * environment variables in application.yml. No defaults contain real addresses.
 *
 * @param recipientEmail team address that receives notifications; blank → notifications are disabled and messages
 *                       stay {@code PENDING} in the database (a warning is logged at startup)
 * @param fromEmail      sender address of notifications; blank → notifications are disabled
 * @param ipHashSalt     salt for the stored IP hash; blank → no IP hash is stored
 */
@ConfigurationProperties("devtech.contact")
public record ContactProperties(String recipientEmail, String fromEmail, String ipHashSalt) {

    public boolean notificationsEnabled() {
        return hasText(recipientEmail) && hasText(fromEmail);
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
