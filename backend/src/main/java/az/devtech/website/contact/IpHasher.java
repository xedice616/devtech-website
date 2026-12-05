package az.devtech.website.contact;

import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

/**
 * Salted SHA-256 of the client IP (ARCHITECTURE §11): lets abuse be correlated without storing the address.
 * Without a configured salt nothing is stored — an unsalted hash of an IPv4 address is trivially reversible.
 */
@Component
public class IpHasher {

    private final String salt;

    public IpHasher(ContactProperties properties) {
        this.salt = properties.ipHashSalt();
    }

    /** @return the hex hash, or {@code null} when no salt is configured or the IP is unknown */
    public String hash(String ip) {
        if (salt == null || salt.isBlank() || ip == null || ip.isBlank()) {
            return null;
        }
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            digest.update(salt.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest.digest(ip.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is required by every Java platform", e);
        }
    }
}
