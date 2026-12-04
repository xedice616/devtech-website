package az.devtech.website.content;

import az.devtech.website.AbstractIntegrationTest;
import az.devtech.website.support.ContentTables;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * The six public content endpoints against controlled fixtures. Each test empties the content tables and inserts
 * its own rows inside a transaction that is rolled back; MockMvc runs in the same thread, so it sees them.
 */
@Transactional
class ContentApiTest extends AbstractIntegrationTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private JdbcTemplate jdbc;

    @BeforeEach
    void emptyContentTables() {
        ContentTables.deleteAll(jdbc);
    }

    // ================================================================== shared behaviour

    @Nested
    class CommonBehaviour {

        @ParameterizedTest(name = "/{0}")
        @ValueSource(strings = {"tracks", "people", "projects", "stories", "partners", "faqs"})
        void emptyAreaReturnsEmptyArrayWithCacheHeaders(String resource) throws Exception {
            mvc.perform(get("/api/v1/" + resource))
                    .andExpect(status().isOk())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                    .andExpect(header().string(HttpHeaders.CACHE_CONTROL, "max-age=300, public"))
                    .andExpect(jsonPath("$", hasSize(0)));
        }

        @ParameterizedTest(name = "/{0}")
        @ValueSource(strings = {"tracks", "people", "projects", "stories", "partners", "faqs"})
        void unsupportedLangIsRejected(String resource) throws Exception {
            mvc.perform(get("/api/v1/" + resource).param("lang", "ru"))
                    .andExpect(status().isBadRequest())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                    .andExpect(jsonPath("$.type").value("urn:devtech:problem:validation"))
                    .andExpect(jsonPath("$.errors[0].field").value("lang"))
                    .andExpect(jsonPath("$.errors[0].code").value("lang.invalid"))
                    .andExpect(header().doesNotExist(HttpHeaders.CACHE_CONTROL));
        }

        @Test
        void langIsCaseInsensitive() throws Exception {
            long id = track("backend", 10, true);
            trackTranslation(id, "en", "Backend");

            mvc.perform(get("/api/v1/tracks").param("lang", "EN"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[0].locale").value("en"));
        }
    }

    // ================================================================== tracks + translation fallback rules

    @Nested
    class Tracks {

        @Test
        void returnsAllFieldsInRequestedLanguage() throws Exception {
            long id = track("backend", 10, true);
            trackTranslation(id, "az", "Backend AZ");
            trackTranslation(id, "en", "Backend EN");

            mvc.perform(get("/api/v1/tracks").param("lang", "en"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$", hasSize(1)))
                    .andExpect(jsonPath("$[0].slug").value("backend"))
                    .andExpect(jsonPath("$[0].locale").value("en"))
                    .andExpect(jsonPath("$[0].title").value("Backend EN"))
                    .andExpect(jsonPath("$[0].shortDescription").value("Short Backend EN"))
                    .andExpect(jsonPath("$[0].description").value("Long Backend EN"))
                    .andExpect(jsonPath("$[0].skills", contains("Skill Backend EN")))
                    .andExpect(jsonPath("$[0].level").value("BEGINNER"))
                    .andExpect(jsonPath("$[0].technologies", contains("Java", "Spring Boot")))
                    .andExpect(jsonPath("$[0].iconKey").value("server"));
        }

        @Test
        void defaultsToAzerbaijani() throws Exception {
            long id = track("backend", 10, true);
            trackTranslation(id, "az", "Backend AZ");
            trackTranslation(id, "en", "Backend EN");

            mvc.perform(get("/api/v1/tracks"))
                    .andExpect(jsonPath("$[0].locale").value("az"))
                    .andExpect(jsonPath("$[0].title").value("Backend AZ"));
        }

        @Test
        void missingEnglishFallsBackToAzerbaijaniPerItem() throws Exception {
            long both = track("backend", 10, true);
            trackTranslation(both, "az", "Backend AZ");
            trackTranslation(both, "en", "Backend EN");
            long azOnly = track("frontend", 20, true);
            trackTranslation(azOnly, "az", "Frontend AZ");

            mvc.perform(get("/api/v1/tracks").param("lang", "en"))
                    .andExpect(jsonPath("$[*].slug", contains("backend", "frontend")))
                    .andExpect(jsonPath("$[*].locale", contains("en", "az")))
                    .andExpect(jsonPath("$[*].title", contains("Backend EN", "Frontend AZ")));
        }

        @Test
        void itemWithoutRequestedOrDefaultTranslationIsExcluded() throws Exception {
            long enOnly = track("mobile", 10, true);
            trackTranslation(enOnly, "en", "Mobile EN");
            long none = track("devops", 20, true);

            mvc.perform(get("/api/v1/tracks").param("lang", "az"))
                    .andExpect(jsonPath("$", hasSize(0)));
            mvc.perform(get("/api/v1/tracks").param("lang", "en"))
                    .andExpect(jsonPath("$[*].slug", contains("mobile")));
        }

        @Test
        void unpublishedItemsAreHidden() throws Exception {
            long visible = track("backend", 10, true);
            trackTranslation(visible, "az", "Backend AZ");
            long hidden = track("frontend", 20, false);
            trackTranslation(hidden, "az", "Frontend AZ");

            mvc.perform(get("/api/v1/tracks"))
                    .andExpect(jsonPath("$[*].slug", contains("backend")));
        }

        @Test
        void orderedByDisplayOrderThenId() throws Exception {
            for (String[] row : new String[][]{{"c-third", "30"}, {"a-first", "10"}, {"b-tie-1", "20"}, {"b-tie-2", "20"}}) {
                long id = track(row[0], Integer.parseInt(row[1]), true);
                trackTranslation(id, "az", row[0]);
            }

            mvc.perform(get("/api/v1/tracks"))
                    .andExpect(jsonPath("$[*].slug", contains("a-first", "b-tie-1", "b-tie-2", "c-third")));
        }
    }

    // ================================================================== people

    @Nested
    class People {

        @BeforeEach
        void fixtures() {
            person("team-1", 10, "TEAM");
            person("mentor-1", 20, "MENTOR");
            person("speaker-1", 30, "SPEAKER");
        }

        @Test
        void returnsAllFields() throws Exception {
            mvc.perform(get("/api/v1/people").param("lang", "en").param("category", "TEAM"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$", hasSize(1)))
                    .andExpect(jsonPath("$[0].slug").value("team-1"))
                    .andExpect(jsonPath("$[0].locale").value("en"))
                    .andExpect(jsonPath("$[0].category").value("TEAM"))
                    .andExpect(jsonPath("$[0].fullName").value("Name team-1"))
                    .andExpect(jsonPath("$[0].roleTitle").value("Role team-1 en"))
                    .andExpect(jsonPath("$[0].organization").value("Org en"))
                    .andExpect(jsonPath("$[0].bio").value(nullValue()))
                    .andExpect(jsonPath("$[0].photoUrl").value("/images/people/team-1.webp"))
                    .andExpect(jsonPath("$[0].linkedinUrl").value(nullValue()))
                    .andExpect(jsonPath("$[0].githubUrl").value(nullValue()))
                    .andExpect(jsonPath("$[0].websiteUrl").value(nullValue()));
        }

        @Test
        void withoutCategoryReturnsEveryone() throws Exception {
            mvc.perform(get("/api/v1/people"))
                    .andExpect(jsonPath("$[*].slug", contains("team-1", "mentor-1", "speaker-1")));
        }

        @Test
        void commaSeparatedCategories() throws Exception {
            mvc.perform(get("/api/v1/people").param("category", "MENTOR,SPEAKER"))
                    .andExpect(jsonPath("$[*].slug", contains("mentor-1", "speaker-1")));
        }

        @Test
        void repeatedCategoryParameters() throws Exception {
            mvc.perform(get("/api/v1/people").param("category", "SPEAKER").param("category", "TEAM"))
                    .andExpect(jsonPath("$[*].slug", contains("team-1", "speaker-1")));
        }

        @Test
        void unknownCategoryIsRejected() throws Exception {
            mvc.perform(get("/api/v1/people").param("category", "ADMIN"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.errors[0].field").value("category"))
                    .andExpect(jsonPath("$.errors[0].code").value("category.invalid"));
        }
    }

    // ================================================================== projects

    @Nested
    class Projects {

        @Test
        void returnsAllFields() throws Exception {
            long id = jdbc.queryForObject("""
                    INSERT INTO project (slug, display_order, status, tech_stack, repo_url, year)
                    VALUES ('site', 10, 'ACTIVE', ARRAY['Java', 'Next.js'], 'https://example.org/repo', 2026) RETURNING id
                    """, Long.class);
            jdbc.update("INSERT INTO project_translation (project_id, locale, title, summary, description) "
                    + "VALUES (?, 'az', 'Sayt', 'Xülasə', 'Təsvir')", id);

            mvc.perform(get("/api/v1/projects").param("lang", "en"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$", hasSize(1)))
                    .andExpect(jsonPath("$[0].slug").value("site"))
                    .andExpect(jsonPath("$[0].locale").value("az"))
                    .andExpect(jsonPath("$[0].title").value("Sayt"))
                    .andExpect(jsonPath("$[0].summary").value("Xülasə"))
                    .andExpect(jsonPath("$[0].description").value("Təsvir"))
                    .andExpect(jsonPath("$[0].status").value("ACTIVE"))
                    .andExpect(jsonPath("$[0].techStack", contains("Java", "Next.js")))
                    .andExpect(jsonPath("$[0].coverImageUrl").value(nullValue()))
                    .andExpect(jsonPath("$[0].repoUrl").value("https://example.org/repo"))
                    .andExpect(jsonPath("$[0].liveUrl").value(nullValue()))
                    .andExpect(jsonPath("$[0].year").value(2026));
        }
    }

    // ================================================================== stories

    @Nested
    class Stories {

        @BeforeEach
        void fixtures() {
            activity("older-activity", 10, "2026-03-01");
            memberStory("story-b", 20);
            activity("newer-activity", 30, "2026-09-01");
            memberStory("story-a", 5);
        }

        @Test
        void withoutCategoryNewestFirstThenUndatedByDisplayOrder() throws Exception {
            mvc.perform(get("/api/v1/stories"))
                    .andExpect(jsonPath("$[*].slug",
                            contains("newer-activity", "older-activity", "story-a", "story-b")));
        }

        @Test
        void categoryFilterUsesDisplayOrder() throws Exception {
            mvc.perform(get("/api/v1/stories").param("category", "ACTIVITY"))
                    .andExpect(jsonPath("$[*].slug", contains("older-activity", "newer-activity")));
            mvc.perform(get("/api/v1/stories").param("category", "MEMBER_STORY"))
                    .andExpect(jsonPath("$[*].slug", contains("story-a", "story-b")));
        }

        @Test
        void activityFieldsAndNullMemberFields() throws Exception {
            mvc.perform(get("/api/v1/stories").param("category", "ACTIVITY").param("lang", "en"))
                    .andExpect(jsonPath("$[0].slug").value("older-activity"))
                    .andExpect(jsonPath("$[0].locale").value("en"))
                    .andExpect(jsonPath("$[0].category").value("ACTIVITY"))
                    .andExpect(jsonPath("$[0].title").value("Title older-activity en"))
                    .andExpect(jsonPath("$[0].summary").value("Summary en"))
                    .andExpect(jsonPath("$[0].body").value(nullValue()))
                    .andExpect(jsonPath("$[0].occurredOn").value("2026-03-01"))
                    .andExpect(jsonPath("$[0].activityType").value("WORKSHOP"))
                    .andExpect(jsonPath("$[0].location").value("Venue en"))
                    .andExpect(jsonPath("$[0].externalUrl").value(nullValue()))
                    .andExpect(jsonPath("$[0].subjectName").value(nullValue()))
                    .andExpect(jsonPath("$[0].subjectRole").value(nullValue()))
                    .andExpect(jsonPath("$[0].subjectPhotoUrl").value(nullValue()));
        }

        @Test
        void memberStoryFieldsAndNullActivityFields() throws Exception {
            mvc.perform(get("/api/v1/stories").param("category", "MEMBER_STORY").param("lang", "en"))
                    .andExpect(jsonPath("$[0].slug").value("story-a"))
                    .andExpect(jsonPath("$[0].category").value("MEMBER_STORY"))
                    .andExpect(jsonPath("$[0].subjectName").value("Subject story-a"))
                    .andExpect(jsonPath("$[0].subjectRole").value("Role en"))
                    .andExpect(jsonPath("$[0].occurredOn").value(nullValue()))
                    .andExpect(jsonPath("$[0].activityType").value(nullValue()))
                    .andExpect(jsonPath("$[0].location").value(nullValue()));
        }

        @Test
        void unknownCategoryIsRejected() throws Exception {
            mvc.perform(get("/api/v1/stories").param("category", "NEWS"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.errors[0].code").value("category.invalid"));
        }
    }

    // ================================================================== partners (optional translation)

    @Nested
    class Partners {

        @Test
        void returnsAllFieldsWithFallbackDescription() throws Exception {
            long id = partner("acme", 10, "STRATEGIC");
            jdbc.update("INSERT INTO partner_translation (partner_id, locale, description) VALUES (?, 'az', 'Təsvir')", id);

            mvc.perform(get("/api/v1/partners").param("lang", "en"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[0].slug").value("acme"))
                    .andExpect(jsonPath("$[0].locale").value("az"))
                    .andExpect(jsonPath("$[0].name").value("Acme"))
                    .andExpect(jsonPath("$[0].description").value("Təsvir"))
                    .andExpect(jsonPath("$[0].logoUrl").value("/images/partners/acme.svg"))
                    .andExpect(jsonPath("$[0].websiteUrl").value(nullValue()))
                    .andExpect(jsonPath("$[0].tier").value("STRATEGIC"));
        }

        @Test
        void partnerWithoutAnyTranslationIsStillListed() throws Exception {
            partner("acme", 10, "SUPPORTER");

            mvc.perform(get("/api/v1/partners").param("lang", "en"))
                    .andExpect(jsonPath("$", hasSize(1)))
                    .andExpect(jsonPath("$[0].locale").value("en"))
                    .andExpect(jsonPath("$[0].description").value(nullValue()));
        }
    }

    // ================================================================== faqs

    @Nested
    class Faqs {

        @Test
        void returnsQuestionAndAnswerInRequestedLanguage() throws Exception {
            long id = jdbc.queryForObject("INSERT INTO faq_item (slug, display_order) VALUES ('join', 10) RETURNING id",
                    Long.class);
            jdbc.update("INSERT INTO faq_item_translation (faq_item_id, locale, question, answer) VALUES "
                    + "(?, 'az', 'Sual?', 'Cavab.'), (?, 'en', 'Question?', 'Answer.')", id, id);

            mvc.perform(get("/api/v1/faqs").param("lang", "en"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[0].slug").value("join"))
                    .andExpect(jsonPath("$[0].locale").value("en"))
                    .andExpect(jsonPath("$[0].question").value("Question?"))
                    .andExpect(jsonPath("$[0].answer").value("Answer."));
        }
    }

    // ================================================================== fixtures

    private long track(String slug, int order, boolean published) {
        return jdbc.queryForObject("""
                INSERT INTO learning_track (slug, display_order, is_published, level, technologies, icon_key)
                VALUES (?, ?, ?, 'BEGINNER', ARRAY['Java', 'Spring Boot'], 'server') RETURNING id
                """, Long.class, slug, order, published);
    }

    private void trackTranslation(long trackId, String locale, String title) {
        jdbc.update("""
                INSERT INTO learning_track_translation (learning_track_id, locale, title, short_description, description, skills)
                VALUES (?, ?, ?, ?, ?, ARRAY[?])
                """, trackId, locale, title, "Short " + title, "Long " + title, "Skill " + title);
    }

    private void person(String slug, int order, String category) {
        long id = jdbc.queryForObject("""
                INSERT INTO person (slug, display_order, category, full_name, photo_url)
                VALUES (?, ?, ?, ?, ?) RETURNING id
                """, Long.class, slug, order, category, "Name " + slug, "/images/people/" + slug + ".webp");
        jdbc.update("INSERT INTO person_translation (person_id, locale, role_title, organization) VALUES "
                + "(?, 'az', ?, 'Org az'), (?, 'en', ?, 'Org en')", id, "Role " + slug + " az", id, "Role " + slug + " en");
    }

    private void activity(String slug, int order, String date) {
        long id = jdbc.queryForObject("""
                INSERT INTO story (slug, display_order, category, activity_type, occurred_on)
                VALUES (?, ?, 'ACTIVITY', 'WORKSHOP', CAST(? AS date)) RETURNING id
                """, Long.class, slug, order, date);
        jdbc.update("INSERT INTO story_translation (story_id, locale, title, summary, location) VALUES "
                + "(?, 'az', ?, 'Summary az', 'Venue az'), (?, 'en', ?, 'Summary en', 'Venue en')",
                id, "Title " + slug + " az", id, "Title " + slug + " en");
    }

    private void memberStory(String slug, int order) {
        long id = jdbc.queryForObject("""
                INSERT INTO story (slug, display_order, category, subject_name)
                VALUES (?, ?, 'MEMBER_STORY', ?) RETURNING id
                """, Long.class, slug, order, "Subject " + slug);
        jdbc.update("INSERT INTO story_translation (story_id, locale, title, summary, subject_role) VALUES "
                + "(?, 'az', ?, 'Summary az', 'Role az'), (?, 'en', ?, 'Summary en', 'Role en')",
                id, "Title " + slug + " az", id, "Title " + slug + " en");
    }

    private long partner(String slug, int order, String tier) {
        return jdbc.queryForObject("""
                INSERT INTO partner (slug, display_order, name, logo_url, tier)
                VALUES (?, ?, 'Acme', ?, ?) RETURNING id
                """, Long.class, slug, order, "/images/partners/" + slug + ".svg", tier);
    }
}
