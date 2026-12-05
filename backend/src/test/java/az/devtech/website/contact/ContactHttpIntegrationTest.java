package az.devtech.website.contact;

import az.devtech.website.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import java.io.ByteArrayInputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * {@code POST /api/v1/contact} over real HTTP against the embedded Tomcat and PostgreSQL:
 * <ul>
 *   <li>chunked bodies (no {@code Content-Length}) are size-limited like any other body;</li>
 *   <li>the client address comes from {@code X-Forwarded-For} only through a trusted proxy (this test connects from
 *       127.0.0.1, which Tomcat's RemoteIpValve trusts like the internal Docker network), using the right-most
 *       untrusted entry — so a value the visitor prepends cannot replace the address the proxy appended.</li>
 * </ul>
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Import(TestcontainersConfiguration.class)
class ContactHttpIntegrationTest {

    private static final String VALID = """
            {"fullName":"Aysel Məmmədova","email":"aysel@example.com","subject":"Chunked sorğu",
             "message":"Salam! Bu mesaj chunked göndərildi.","locale":"az","website":""}""";

    private final HttpClient http = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();

    @LocalServerPort
    private int port;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private IpHasher ipHasher;

    @BeforeEach
    void clean() {
        jdbc.update("DELETE FROM contact_message");
    }

    /** {@code ofInputStream} has no known length, so the JDK client sends {@code Transfer-Encoding: chunked}. */
    private HttpResponse<String> postChunked(byte[] body, String forwardedFor) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/v1/contact"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofInputStream(() -> new ByteArrayInputStream(body)));
        if (forwardedFor != null) {
            request.header("X-Forwarded-For", forwardedFor);
        }
        return http.send(request.build(), HttpResponse.BodyHandlers.ofString());
    }

    private List<String> storedIpHashes() {
        return jdbc.queryForList("SELECT ip_hash FROM contact_message ORDER BY id", String.class);
    }

    @Test
    void validChunkedMessageIsAcceptedAndStoredWithCorrectUtf8() throws Exception {
        HttpResponse<String> response = postChunked(VALID.getBytes(StandardCharsets.UTF_8), "198.51.100.10");

        assertThat(response.statusCode()).isEqualTo(202);
        assertThat(jdbc.queryForObject("SELECT full_name FROM contact_message", String.class))
                .isEqualTo("Aysel Məmmədova");
    }

    @Test
    void oversizedChunkedBodyIs413AndNothingIsStored() throws Exception {
        String huge = VALID.replace("Salam! Bu mesaj chunked göndərildi.", "x".repeat(20_000));

        HttpResponse<String> response = postChunked(huge.getBytes(StandardCharsets.UTF_8), "198.51.100.11");

        assertThat(response.statusCode()).isEqualTo(413);
        assertThat(response.headers().firstValue("Content-Type")).hasValueSatisfying(
                type -> assertThat(type).startsWith("application/problem+json"));
        assertThat(response.body()).contains("urn:devtech:problem:payload-too-large");
        assertThat(storedIpHashes()).isEmpty();
    }

    @Test
    void veryLargeChunkedBodyIsRejectedWithoutReadingItAll() throws Exception {
        String huge = VALID.replace("Salam! Bu mesaj chunked göndərildi.", "x".repeat(5_000_000));

        HttpResponse<String> response = postChunked(huge.getBytes(StandardCharsets.UTF_8), "198.51.100.12");

        assertThat(response.statusCode()).isEqualTo(413);
        assertThat(storedIpHashes()).isEmpty();
    }

    @Test
    void clientAddressIsTakenFromTheTrustedProxyHeader() throws Exception {
        postChunked(VALID.getBytes(StandardCharsets.UTF_8), "198.51.100.20");

        assertThat(storedIpHashes()).containsExactly(ipHasher.hash("198.51.100.20"));
    }

    @Test
    void spoofedLeftmostAddressIsIgnored() throws Exception {
        // A visitor sends "X-Forwarded-For: 203.0.113.99"; the proxy appends the real address.
        postChunked(VALID.getBytes(StandardCharsets.UTF_8), "203.0.113.99, 198.51.100.21");

        assertThat(storedIpHashes()).containsExactly(ipHasher.hash("198.51.100.21"));
    }
}
