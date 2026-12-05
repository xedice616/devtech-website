package az.devtech.website.common.config;

import az.devtech.website.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.logging.LoggingInitializationContext;
import org.springframework.boot.logging.LoggingSystem;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.StandardEnvironment;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * The production profile must not expose API docs or health details.
 * DEVTECH_DB_* values are dummies: the actual connection comes from the Testcontainer (@ServiceConnection),
 * which proves the prod profile starts when its required variables are present.
 */
@SpringBootTest(properties = {
        "DEVTECH_DB_URL=jdbc:postgresql://placeholder.invalid:5432/unused",
        "DEVTECH_DB_USERNAME=unused",
        "DEVTECH_DB_PASSWORD=unused",
        // Flyway gets its own connection in prod; Testcontainers' default credentials, so migrations really run.
        "DEVTECH_FLYWAY_USERNAME=test",
        "DEVTECH_FLYWAY_PASSWORD=test"
})
@AutoConfigureMockMvc
@ActiveProfiles("prod")
@Import(TestcontainersConfiguration.class)
@ExtendWith(OutputCaptureExtension.class)
class ProdProfileTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private ConfigurableEnvironment environment;

    @Test
    void openApiAndSwaggerAreDisabled() throws Exception {
        mvc.perform(get("/v3/api-docs")).andExpect(status().isNotFound());
        mvc.perform(get("/swagger-ui/index.html")).andExpect(status().isNotFound());
        mvc.perform(get("/swagger-ui.html")).andExpect(status().isNotFound());
    }

    /** Production logs are JSON lines with the request id and without the visitor's personal data. */
    @Test
    void logsAreStructuredJsonWithRequestIdAndNoPersonalData(CapturedOutput output) throws Exception {
        // Logback is configured once per JVM by whichever test context starts first, so apply this context's
        // (prod) logging configuration explicitly and restore the default afterwards — independent of test order.
        LoggingSystem logging = LoggingSystem.get(getClass().getClassLoader());
        reinitialize(logging, environment);
        try {
            assertProdLogLine(output);
        } finally {
            reinitialize(logging, new StandardEnvironment());
        }
    }

    private static void reinitialize(LoggingSystem logging, ConfigurableEnvironment env) {
        logging.cleanUp();
        logging.beforeInitialize();
        logging.initialize(new LoggingInitializationContext(env), null, null);
    }

    private void assertProdLogLine(CapturedOutput output) throws Exception {
        mvc.perform(post("/api/v1/contact").contentType(MediaType.APPLICATION_JSON)
                        .header("X-Request-Id", "prodtest-request-0001")
                        .content("""
                                {"fullName":"Privacy Person","email":"privacy.person@example.com",
                                 "subject":"Private subject","message":"Private message text","locale":"en","website":""}"""))
                .andExpect(status().isAccepted());

        String line = output.getOut().lines().filter(l -> l.contains("stored (locale=en)")).findFirst().orElseThrow();
        assertThat(line).startsWith("{").endsWith("}")
                .contains("\"http\":{\"request\":{\"id\":\"prodtest-request-0001\"}}")
                .contains("\"service\":{\"name\":\"devtech-website-backend\"}");
        assertThat(output.getOut()).doesNotContain("Privacy Person", "privacy.person@example.com", "Private subject",
                "Private message text");
    }

    /** A constraint violation must not echo row values (personal data) into the exception message. */
    @Test
    void databaseErrorsDoNotEchoRowValues() {
        assertThatThrownBy(() -> jdbc.update("INSERT INTO contact_message (full_name, email, subject, message, locale) "
                + "VALUES ('X', 'secret.visitor@example.com', 'Subject', 'Long enough text', 'en')"))
                .rootCause()
                .hasMessageContaining("ck_contact_message_full_name")
                .hasMessageNotContaining("secret.visitor@example.com");
    }

    @Test
    void healthIsUpWithoutDetails() throws Exception {
        mvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.components").doesNotExist());
    }
}
