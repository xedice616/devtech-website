package az.devtech.website.common.web;

import java.net.URI;

/**
 * Problem {@code type} identifiers (RFC 9457). URNs are used so the API does not depend on a domain name,
 * which is not confirmed yet.
 */
public final class ProblemTypes {

    public static final URI VALIDATION = URI.create("urn:devtech:problem:validation");
    public static final URI INTERNAL_ERROR = URI.create("urn:devtech:problem:internal-error");
    public static final URI RATE_LIMITED = URI.create("urn:devtech:problem:rate-limited");
    public static final URI PAYLOAD_TOO_LARGE = URI.create("urn:devtech:problem:payload-too-large");

    private ProblemTypes() {
    }
}
