package az.devtech.website.schema;

import az.devtech.website.TestcontainersConfiguration;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Production database layout: Flyway migrates as the schema owner, the application runs as the least-privilege
 * runtime role ({@code afterMigrate.sql}). The whole application is started as that role, so the test proves both
 * that it has everything it needs and that it cannot change the schema or delete data.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class RuntimeDatabaseRoleIntegrationTest {

    private static final String RUNTIME_ROLE = "devtech_app";

    private static final PostgreSQLContainer POSTGRES =
            new PostgreSQLContainer(DockerImageName.parse(TestcontainersConfiguration.POSTGRES_IMAGE))
                    .withInitScript("testcontainers/runtime-role.sql");

    static {
        POSTGRES.start();
    }

    @AfterAll
    static void stop() {
        POSTGRES.stop();
    }

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        registry.add("spring.datasource.username", () -> RUNTIME_ROLE);
        registry.add("spring.datasource.password", () -> "runtime-role-test-only");
        registry.add("spring.flyway.user", POSTGRES::getUsername);
        registry.add("spring.flyway.password", POSTGRES::getPassword);
        registry.add("spring.flyway.placeholders.runtime_role", () -> RUNTIME_ROLE);
    }

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private MockMvc mvc;

    @Test
    void applicationRunsAsTheRuntimeRoleAndMigrationsRanAsTheOwner() {
        assertThat(jdbc.queryForObject("SELECT current_user", String.class)).isEqualTo(RUNTIME_ROLE);
        assertThat(jdbc.queryForObject("SELECT tableowner FROM pg_tables WHERE tablename = 'contact_message'",
                String.class)).isEqualTo(POSTGRES.getUsername());
    }

    @Test
    void readsContentAndStoresContactMessages() throws Exception {
        mvc.perform(get("/api/v1/faqs").param("lang", "az")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/contact").contentType(MediaType.APPLICATION_JSON).content("""
                        {"fullName":"Aysel","email":"aysel@example.com","subject":"Subject","message":"Long enough text",
                         "locale":"az","website":""}"""))
                .andExpect(status().isAccepted());

        // Delivery bookkeeping (ContactDelivery) updates the row.
        assertThat(jdbc.update("UPDATE contact_message SET email_status = 'SENT', email_attempts = 1, sent_at = now()"))
                .isPositive();
    }

    @Test
    void cannotChangeTheSchema() {
        assertThatThrownBy(() -> jdbc.execute("CREATE TABLE intruder (id int)")).rootCause().hasMessageContaining("permission denied");
        assertThatThrownBy(() -> jdbc.execute("ALTER TABLE contact_message ADD COLUMN x int"))
                .rootCause().hasMessageContaining("must be owner");
        assertThatThrownBy(() -> jdbc.execute("DROP TABLE contact_message")).rootCause().hasMessageContaining("must be owner");
    }

    @Test
    void cannotDeleteOrRewriteData() {
        assertThatThrownBy(() -> jdbc.update("DELETE FROM contact_message")).rootCause().hasMessageContaining("permission denied");
        assertThatThrownBy(() -> jdbc.execute("TRUNCATE contact_message")).rootCause().hasMessageContaining("permission denied");
        assertThatThrownBy(() -> jdbc.update("UPDATE person SET slug = slug")).rootCause().hasMessageContaining("permission denied");
        assertThatThrownBy(() -> jdbc.update("INSERT INTO faq_item (slug, display_order) VALUES ('x', 1)"))
                .rootCause().hasMessageContaining("permission denied");
    }

    @Test
    void cannotReadMigrationHistory() {
        assertThatThrownBy(() -> jdbc.queryForList("SELECT * FROM flyway_schema_history"))
                .rootCause().hasMessageContaining("permission denied");
    }
}
