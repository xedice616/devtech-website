package az.devtech.website.common.web;

import az.devtech.website.AbstractIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class GlobalExceptionHandlerTest extends AbstractIntegrationTest {

    @Autowired
    private MockMvc mvc;

    // ------------------------------------------------------------------ ?lang= handling

    @Test
    void missingLangDefaultsToAzerbaijani() throws Exception {
        mvc.perform(get("/test-only/lang"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lang").value("az"));
    }

    @Test
    void supportedLangIsAccepted() throws Exception {
        mvc.perform(get("/test-only/lang").param("lang", "en"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lang").value("en"));
    }

    @Test
    void unsupportedLangIsBadRequestProblem() throws Exception {
        mvc.perform(get("/test-only/lang").param("lang", "fr"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.type").value("urn:devtech:problem:validation"))
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.errors", hasSize(1)))
                .andExpect(jsonPath("$.errors[0].field").value("lang"))
                .andExpect(jsonPath("$.errors[0].code").value("lang.invalid"));
    }

    // ------------------------------------------------------------------ body validation

    @Test
    void validBodyPasses() throws Exception {
        mvc.perform(post("/test-only/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Test Visitor","email":"visitor@example.com","message":"Long enough message"}
                                """))
                .andExpect(status().isOk());
    }

    @Test
    void invalidBodyReturnsFieldCodes() throws Exception {
        mvc.perform(post("/test-only/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"X","email":"not-an-email","message":"short"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.type").value("urn:devtech:problem:validation"))
                .andExpect(jsonPath("$.title").value("Validation failed"))
                .andExpect(jsonPath("$.errors[*].code", containsInAnyOrder(
                        "fullName.tooShort", "email.invalid", "message.tooShort")));
    }

    @Test
    void missingFieldsAreReportedAsRequired() throws Exception {
        mvc.perform(post("/test-only/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].code", containsInAnyOrder(
                        "fullName.required", "email.required", "message.required")));
    }

    @Test
    void tooLongValueIsReportedAsTooLong() throws Exception {
        String longName = "a".repeat(101);
        mvc.perform(post("/test-only/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"%s","email":"visitor@example.com","message":"Long enough message"}
                                """.formatted(longName)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].code", containsInAnyOrder("fullName.tooLong")));
    }

    @Test
    void malformedJsonIsBadRequestProblem() throws Exception {
        mvc.perform(post("/test-only/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{not json"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    // ------------------------------------------------------------------ other errors

    @Test
    void unknownPathIsNotFoundProblem() throws Exception {
        mvc.perform(get("/api/v1/does-not-exist"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void wrongMethodIsMethodNotAllowedProblem() throws Exception {
        mvc.perform(post("/test-only/lang"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    void unexpectedErrorIsGenericAndLeaksNoDetails() throws Exception {
        mvc.perform(get("/test-only/boom"))
                .andExpect(status().isInternalServerError())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.type").value("urn:devtech:problem:internal-error"))
                .andExpect(jsonPath("$.detail").value("An unexpected error occurred."))
                .andExpect(content().string(not(containsString("secret internal detail"))))
                .andExpect(content().string(not(containsString("IllegalStateException"))));
    }
}
