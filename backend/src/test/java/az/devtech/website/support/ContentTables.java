package az.devtech.website.support;

import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Test helper: empties all content tables (translations cascade). Call it inside a test transaction so the
 * seeded placeholder content from {@code R__content_*.sql} comes back after rollback.
 */
public final class ContentTables {

    private ContentTables() {
    }

    public static void deleteAll(JdbcTemplate jdbc) {
        jdbc.execute("DELETE FROM learning_track; DELETE FROM person; DELETE FROM project; "
                + "DELETE FROM story; DELETE FROM partner; DELETE FROM faq_item");
    }
}
