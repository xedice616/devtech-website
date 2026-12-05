package az.devtech.website.contact;

import az.devtech.website.AbstractIntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * {@code POST /api/v1/contact} end to end against real PostgreSQL (Testcontainers): the row Flyway's schema
 * accepts, what is (not) stored, and the rate limit. Notifications are disabled in the test profile.
 */
class ContactApiIntegrationTest extends AbstractIntegrationTest {

    private static final AtomicInteger CLIENT = new AtomicInteger();

    @Autowired
    private MockMvc mvc;

    @Autowired
    private JdbcTemplate jdbc;

    private String clientIp;

    @BeforeEach
    void setUp() {
        jdbc.update("DELETE FROM contact_message");
        clientIp = "203.0.113." + CLIENT.incrementAndGet();
    }

    private MockHttpServletRequestBuilder contact(String json) {
        return post("/api/v1/contact").contentType(MediaType.APPLICATION_JSON).content(json)
                .with(request -> {
                    request.setRemoteAddr(clientIp);
                    return request;
                });
    }

    private long count() {
        Long count = jdbc.queryForObject("SELECT count(*) FROM contact_message", Long.class);
        return count == null ? 0 : count;
    }

    @Test
    void storesANormalisedPendingMessage() throws Exception {
        mvc.perform(contact("""
                        {"fullName":"  Aysel Məmmədova ","email":" aysel@example.com ",
                         "subject":"Sual\\r\\nBcc: x@example.com","message":"  Salam!\\nBir sualım var.  ",
                         "locale":"en","website":""}"""))
                .andExpect(status().isAccepted());

        Map<String, Object> row = jdbc.queryForMap("SELECT * FROM contact_message");
        assertThat(row)
                .containsEntry("full_name", "Aysel Məmmədova")
                .containsEntry("email", "aysel@example.com")
                .containsEntry("subject", "Sual Bcc: x@example.com")
                .containsEntry("message", "Salam!\nBir sualım var.")
                .containsEntry("locale", "en")
                .containsEntry("email_status", "PENDING")
                .containsEntry("email_attempts", 0);
        assertThat(row.get("created_at")).isNotNull();
        assertThat(row.get("sent_at")).isNull();
        assertThat((String) row.get("ip_hash")).hasSize(64).doesNotContain(clientIp);
    }

    @Test
    void invalidMessageIsNotStored() throws Exception {
        mvc.perform(contact("""
                        {"fullName":"Aysel","email":"aysel@example","subject":"Hi","message":"Long enough text",
                         "locale":"az","website":""}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].code").value(org.hamcrest.Matchers.containsInAnyOrder(
                        "email.invalid", "subject.tooShort")));

        assertThat(count()).isZero();
    }

    @Test
    void honeypotMessageIsAcceptedButNotStored() throws Exception {
        mvc.perform(contact("""
                        {"fullName":"Bot","email":"bot@example.com","subject":"Buy now","message":"Spam spam spam",
                         "locale":"en","website":"http://spam.example"}"""))
                .andExpect(status().isAccepted());

        assertThat(count()).isZero();
    }

    @Test
    void fourthMessageFromOneClientIsRateLimitedAndNotStored() throws Exception {
        String valid = """
                {"fullName":"Aysel","email":"aysel@example.com","subject":"Subject","message":"Long enough text",
                 "locale":"az","website":""}""";
        for (int i = 0; i < 3; i++) {
            mvc.perform(contact(valid)).andExpect(status().isAccepted());
        }
        mvc.perform(contact(valid))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().exists("Retry-After"));

        assertThat(count()).isEqualTo(3);
    }
}
