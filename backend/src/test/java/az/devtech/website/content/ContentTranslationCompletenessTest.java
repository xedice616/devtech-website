package az.devtech.website.content;

import az.devtech.website.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * The CI gate for content files (docs/CONTENT-GUIDE.md rule 1): runs against the content actually shipped in
 * {@code R__content_*.sql} and fails when a published item lacks its {@code az} or {@code en} translation.
 */
class ContentTranslationCompletenessTest extends AbstractIntegrationTest {

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private MockMvc mvc;

    @ParameterizedTest(name = "{0}")
    @CsvSource({
            "learning_track, learning_track_translation, learning_track_id",
            "person,         person_translation,         person_id",
            "project,        project_translation,        project_id",
            "story,          story_translation,          story_id",
            "faq_item,       faq_item_translation,       faq_item_id"
    })
    void everyPublishedItemHasBothLanguages(String table, String translationTable, String fk) {
        List<String> incomplete = jdbc.queryForList("""
                SELECT b.slug FROM %s b
                WHERE b.is_published
                  AND (SELECT count(DISTINCT t.locale) FROM %s t WHERE t.%s = b.id AND t.locale IN ('az', 'en')) < 2
                ORDER BY b.slug
                """.formatted(table, translationTable, fk), String.class);

        assertThat(incomplete).as("published %s rows missing an az or en translation", table).isEmpty();
    }

    /** Partner descriptions are optional, but if a partner has one, it must exist in both languages. */
    @Test
    void partnersHaveNoneOrBothLanguages() {
        List<String> incomplete = jdbc.queryForList("""
                SELECT p.slug FROM partner p
                WHERE p.is_published
                  AND (SELECT count(DISTINCT t.locale) FROM partner_translation t WHERE t.partner_id = p.id) = 1
                ORDER BY p.slug
                """, String.class);

        assertThat(incomplete).as("published partners with only one translation").isEmpty();
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"tracks", "people", "projects", "stories", "partners", "faqs"})
    void shippedContentIsServedInBothLanguagesWithoutFallback(String resource) throws Exception {
        String table = switch (resource) {
            case "tracks" -> "learning_track";
            case "people" -> "person";
            case "projects" -> "project";
            case "stories" -> "story";
            case "partners" -> "partner";
            case "faqs" -> "faq_item";
            default -> throw new IllegalArgumentException(resource);
        };
        Integer published = jdbc.queryForObject(
                "SELECT count(*) FROM " + table + " WHERE is_published", Integer.class);
        assertThat(published).as("seeded %s", table).isPositive();

        for (String lang : List.of("az", "en")) {
            mvc.perform(get("/api/v1/" + resource).param("lang", lang))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$", hasSize(published)))
                    .andExpect(jsonPath("$[*].locale", everyItem(is(lang))));
        }
    }
}
