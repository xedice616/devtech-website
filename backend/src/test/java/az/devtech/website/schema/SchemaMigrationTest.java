package az.devtech.website.schema;

import az.devtech.website.AbstractIntegrationTest;
import az.devtech.website.support.ContentTables;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Verifies V1__schema.sql against a real PostgreSQL: migration state, tables, and the constraints that
 * protect content integrity. Each test runs in a transaction that is rolled back.
 * A test asserts at most one failing statement, because PostgreSQL aborts the transaction after an error.
 * Content tables are emptied first (inside the transaction) so the seeded placeholder content does not interfere.
 */
@Transactional
class SchemaMigrationTest extends AbstractIntegrationTest {

    @Autowired
    private JdbcTemplate jdbc;

    @BeforeEach
    void emptyContentTables() {
        ContentTables.deleteAll(jdbc);
    }

    // ------------------------------------------------------------------ migration state

    @Test
    void flywayAppliedV1Successfully() {
        List<Map<String, Object>> history = jdbc.queryForList(
                "SELECT version, success FROM flyway_schema_history WHERE version IS NOT NULL ORDER BY installed_rank");

        assertThat(history).isNotEmpty();
        assertThat(history.getFirst()).containsEntry("version", "1").containsEntry("success", true);
        assertThat(history).allSatisfy(row -> assertThat(row.get("success")).isEqualTo(true));
    }

    @Test
    void repeatableContentMigrationsApplied() {
        List<String> scripts = jdbc.queryForList(
                "SELECT script FROM flyway_schema_history WHERE version IS NULL AND success ORDER BY script",
                String.class);

        assertThat(scripts).containsExactly(
                "R__content_faqs.sql", "R__content_partners.sql", "R__content_people.sql",
                "R__content_projects.sql", "R__content_stories.sql", "R__content_tracks.sql");
    }

    @Test
    void allExpectedTablesExist() {
        List<String> tables = jdbc.queryForList(
                "SELECT table_name FROM information_schema.tables "
                        + "WHERE table_schema = 'public' AND table_type = 'BASE TABLE'",
                String.class);

        assertThat(tables).contains(
                "learning_track", "learning_track_translation",
                "person", "person_translation",
                "project", "project_translation",
                "story", "story_translation",
                "partner", "partner_translation",
                "faq_item", "faq_item_translation",
                "contact_message");
    }

    @Test
    void everyTranslationTableHasCompositePrimaryKeyOnParentAndLocale() {
        List<String> pkColumns = jdbc.queryForList("""
                SELECT tc.table_name || ':' || string_agg(kcu.column_name, ',' ORDER BY kcu.ordinal_position)
                FROM information_schema.table_constraints tc
                JOIN information_schema.key_column_usage kcu
                  ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
                WHERE tc.constraint_type = 'PRIMARY KEY'
                  AND tc.table_schema = 'public'
                  AND tc.table_name LIKE '%\\_translation'
                GROUP BY tc.table_name
                """, String.class);

        assertThat(pkColumns).containsExactlyInAnyOrder(
                "learning_track_translation:learning_track_id,locale",
                "person_translation:person_id,locale",
                "project_translation:project_id,locale",
                "story_translation:story_id,locale",
                "partner_translation:partner_id,locale",
                "faq_item_translation:faq_item_id,locale");
    }

    // ------------------------------------------------------------------ shared content rules

    @Nested
    class ContentRules {

        @Test
        void validTrackWithBothTranslationsIsAccepted() {
            long id = insertTrack("backend-java");
            insertTrackTranslation(id, "az");
            insertTrackTranslation(id, "en");

            Integer count = jdbc.queryForObject(
                    "SELECT count(*) FROM learning_track_translation WHERE learning_track_id = ?", Integer.class, id);
            assertThat(count).isEqualTo(2);
        }

        @Test
        void arrayColumnsDefaultToEmpty() {
            long id = jdbc.queryForObject(
                    "INSERT INTO learning_track (slug, level) VALUES ('defaults', 'BEGINNER') RETURNING id", Long.class);

            Integer length = jdbc.queryForObject(
                    "SELECT cardinality(technologies) FROM learning_track WHERE id = ?", Integer.class, id);
            assertThat(length).isZero();
        }

        @Test
        void slugMustBeLowercaseKebabCase() {
            assertViolates("ck_learning_track_slug", () -> insertTrack("Backend_Java"));
        }

        @Test
        void slugMustBeUnique() {
            insertTrack("frontend");
            assertViolates("uq_learning_track_slug", () -> insertTrack("frontend"));
        }

        @Test
        void localeMustBeAzOrEn() {
            long id = insertTrack("mobile");
            assertViolates("ck_learning_track_translation_locale", () -> insertTrackTranslation(id, "ru"));
        }

        @Test
        void onlyOneTranslationPerLocale() {
            long id = insertTrack("devops");
            insertTrackTranslation(id, "en");
            assertViolates("pk_learning_track_translation", () -> insertTrackTranslation(id, "en"));
        }

        @Test
        void translationRequiresExistingParent() {
            assertViolates("learning_track_translation_learning_track_id_fkey",
                    () -> insertTrackTranslation(999_999L, "az"));
        }

        @Test
        void deletingParentCascadesToTranslations() {
            long id = insertTrack("data-science");
            insertTrackTranslation(id, "az");
            insertTrackTranslation(id, "en");

            jdbc.update("DELETE FROM learning_track WHERE id = ?", id);

            Integer remaining = jdbc.queryForObject(
                    "SELECT count(*) FROM learning_track_translation WHERE learning_track_id = ?", Integer.class, id);
            assertThat(remaining).isZero();
        }

        @Test
        void blankTitleIsRejected() {
            long id = insertTrack("ai");
            assertViolates("ck_learning_track_translation_title", () -> jdbc.update(
                    "INSERT INTO learning_track_translation (learning_track_id, locale, title, short_description, description) "
                            + "VALUES (?, 'az', '   ', 's', 'd')", id));
        }

        @Test
        void trackLevelMustBeKnown() {
            assertViolates("ck_learning_track_level", () -> jdbc.update(
                    "INSERT INTO learning_track (slug, level) VALUES ('x', 'EXPERT')"));
        }
    }

    // ------------------------------------------------------------------ people / projects / partners

    @Nested
    class OtherContentTables {

        @Test
        void personCategoryMustBeTeamMentorOrSpeaker() {
            assertViolates("ck_person_category", () -> jdbc.update(
                    "INSERT INTO person (slug, category, full_name) VALUES ('jane-doe', 'ADMIN', 'Jane Doe')"));
        }

        @Test
        void personWithTranslationsIsAccepted() {
            long id = jdbc.queryForObject(
                    "INSERT INTO person (slug, category, full_name) VALUES ('john-doe', 'MENTOR', 'John Doe') RETURNING id",
                    Long.class);
            jdbc.update("INSERT INTO person_translation (person_id, locale, role_title) VALUES (?, 'az', 'Mentor')", id);
            jdbc.update("INSERT INTO person_translation (person_id, locale, role_title) VALUES (?, 'en', 'Mentor')", id);

            Integer count = jdbc.queryForObject(
                    "SELECT count(*) FROM person_translation WHERE person_id = ?", Integer.class, id);
            assertThat(count).isEqualTo(2);
        }

        @Test
        void projectStatusMustBeKnown() {
            assertViolates("ck_project_status", () -> jdbc.update(
                    "INSERT INTO project (slug, status) VALUES ('site', 'ARCHIVED')"));
        }

        @Test
        void projectYearMustBePlausible() {
            assertViolates("ck_project_year", () -> jdbc.update(
                    "INSERT INTO project (slug, status, year) VALUES ('site', 'ACTIVE', 1999)"));
        }

        @Test
        void partnerTierMustBeKnown() {
            assertViolates("ck_partner_tier", () -> jdbc.update(
                    "INSERT INTO partner (slug, name, tier) VALUES ('acme', 'Acme', 'GOLD')"));
        }

        @Test
        void partnerTranslationDescriptionIsOptional() {
            long id = jdbc.queryForObject(
                    "INSERT INTO partner (slug, name, tier) VALUES ('acme', 'Acme', 'SUPPORTER') RETURNING id", Long.class);
            jdbc.update("INSERT INTO partner_translation (partner_id, locale) VALUES (?, 'az')", id);

            Integer count = jdbc.queryForObject(
                    "SELECT count(*) FROM partner_translation WHERE partner_id = ?", Integer.class, id);
            assertThat(count).isEqualTo(1);
        }

        @Test
        void faqAnswerMustNotBeBlank() {
            long id = jdbc.queryForObject("INSERT INTO faq_item (slug) VALUES ('who-can-join') RETURNING id", Long.class);
            assertViolates("ck_faq_item_translation_answer", () -> jdbc.update(
                    "INSERT INTO faq_item_translation (faq_item_id, locale, question, answer) VALUES (?, 'az', 'Q?', '')",
                    id));
        }
    }

    // ------------------------------------------------------------------ stories

    @Nested
    class Stories {

        @Test
        void validActivityIsAccepted() {
            jdbc.update("INSERT INTO story (slug, category, activity_type, occurred_on) "
                    + "VALUES ('hackathon-2026', 'ACTIVITY', 'HACKATHON', DATE '2026-05-10')");
            assertThat(countStories()).isEqualTo(1);
        }

        @Test
        void validMemberStoryIsAccepted() {
            jdbc.update("INSERT INTO story (slug, category, subject_name) VALUES ('first-job', 'MEMBER_STORY', 'Aylin')");
            assertThat(countStories()).isEqualTo(1);
        }

        @Test
        void activityRequiresActivityType() {
            assertViolates("ck_story_category_fields", () -> jdbc.update(
                    "INSERT INTO story (slug, category, occurred_on) VALUES ('meetup', 'ACTIVITY', DATE '2026-01-01')"));
        }

        @Test
        void activityRequiresDate() {
            assertViolates("ck_story_category_fields", () -> jdbc.update(
                    "INSERT INTO story (slug, category, activity_type) VALUES ('meetup', 'ACTIVITY', 'EVENT')"));
        }

        @Test
        void memberStoryRequiresSubjectName() {
            assertViolates("ck_story_category_fields", () -> jdbc.update(
                    "INSERT INTO story (slug, category) VALUES ('journey', 'MEMBER_STORY')"));
        }

        @Test
        void memberStoryMustNotHaveActivityType() {
            assertViolates("ck_story_category_fields", () -> jdbc.update(
                    "INSERT INTO story (slug, category, subject_name, activity_type) "
                            + "VALUES ('journey', 'MEMBER_STORY', 'Aylin', 'WORKSHOP')"));
        }

        @Test
        void activityTypeMustBeKnown() {
            assertViolates("ck_story_activity_type", () -> jdbc.update(
                    "INSERT INTO story (slug, category, activity_type, occurred_on) "
                            + "VALUES ('party', 'ACTIVITY', 'PARTY', DATE '2026-01-01')"));
        }

        private Integer countStories() {
            return jdbc.queryForObject("SELECT count(*) FROM story", Integer.class);
        }
    }

    // ------------------------------------------------------------------ contact messages

    @Nested
    class ContactMessages {

        @Test
        void newMessageDefaultsToPendingWithZeroAttempts() {
            long id = insertContactMessage("Valid message text");

            Map<String, Object> row = jdbc.queryForMap(
                    "SELECT email_status, email_attempts, sent_at FROM contact_message WHERE id = ?", id);
            assertThat(row)
                    .containsEntry("email_status", "PENDING")
                    .containsEntry("email_attempts", 0)
                    .containsEntry("sent_at", null);
        }

        @Test
        void statusMustBeKnown() {
            long id = insertContactMessage("Valid message text");
            assertViolates("ck_contact_message_status", () -> jdbc.update(
                    "UPDATE contact_message SET email_status = 'BOUNCED' WHERE id = ?", id));
        }

        @Test
        void sentStatusRequiresSentAt() {
            long id = insertContactMessage("Valid message text");
            assertViolates("ck_contact_message_sent_at", () -> jdbc.update(
                    "UPDATE contact_message SET email_status = 'SENT' WHERE id = ?", id));
        }

        @Test
        void sentStatusWithSentAtIsAccepted() {
            long id = insertContactMessage("Valid message text");
            int updated = jdbc.update(
                    "UPDATE contact_message SET email_status = 'SENT', sent_at = now() WHERE id = ?", id);
            assertThat(updated).isEqualTo(1);
        }

        @Test
        void messageMustBeAtLeastTenCharacters() {
            assertViolates("ck_contact_message_message", () -> insertContactMessage("Too short"));
        }

        @Test
        void attemptsCannotBeNegative() {
            long id = insertContactMessage("Valid message text");
            assertViolates("ck_contact_message_attempts", () -> jdbc.update(
                    "UPDATE contact_message SET email_attempts = -1 WHERE id = ?", id));
        }

        private long insertContactMessage(String message) {
            return jdbc.queryForObject(
                    "INSERT INTO contact_message (full_name, email, subject, message, locale) "
                            + "VALUES ('Test Visitor', 'visitor@example.com', 'Hello', ?, 'en') RETURNING id",
                    Long.class, message);
        }
    }

    // ------------------------------------------------------------------ helpers

    private long insertTrack(String slug) {
        return jdbc.queryForObject(
                "INSERT INTO learning_track (slug, level, technologies) VALUES (?, 'BEGINNER', ARRAY['Java']) RETURNING id",
                Long.class, slug);
    }

    private void insertTrackTranslation(long trackId, String locale) {
        jdbc.update("INSERT INTO learning_track_translation "
                        + "(learning_track_id, locale, title, short_description, description, skills) "
                        + "VALUES (?, ?, 'Title', 'Short', 'Long description', ARRAY['Skill'])",
                trackId, locale);
    }

    private static void assertViolates(String constraintName, Runnable statement) {
        assertThatThrownBy(statement::run)
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining(constraintName);
    }
}
