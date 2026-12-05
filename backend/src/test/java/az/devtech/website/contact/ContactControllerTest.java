package az.devtech.website.contact;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.time.Clock;
import java.util.concurrent.atomic.AtomicInteger;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * HTTP contract of {@code POST /api/v1/contact} (docs/API.md) with the real controller, service, validation, rate
 * limiter, body limit filter and exception handler; only the repository is mocked (the database round trip is
 * covered by {@code ContactApiIntegrationTest}).
 */
@WebMvcTest(ContactController.class)
@Import(ContactControllerTest.Wiring.class)
@TestPropertySource(properties = "devtech.contact.ip-hash-salt=test-salt")
class ContactControllerTest {

    @TestConfiguration
    @EnableConfigurationProperties(ContactProperties.class)
    @Import({ContactService.class, ContactRateLimiter.class, IpHasher.class})
    static class Wiring {
        @Bean
        Clock clock() {
            return Clock.systemUTC();
        }
    }

    private static final AtomicInteger CLIENT = new AtomicInteger();

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ContactMessageRepository repository;

    private String clientIp;

    @BeforeEach
    void freshClient() {
        // The rate limiter is shared by the whole test context; each test gets its own client address.
        clientIp = "198.51.100." + CLIENT.incrementAndGet();
        when(repository.save(any(ContactMessage.class))).thenAnswer(invocation -> {
            ContactMessage message = invocation.getArgument(0);
            ReflectionTestUtils.setField(message, "id", 1L);
            return message;
        });
    }

    private RequestPostProcessor from(String ip) {
        return request -> {
            request.setRemoteAddr(ip);
            return request;
        };
    }

    private MockHttpServletRequestBuilder contact(String json) {
        return post("/api/v1/contact").contentType(MediaType.APPLICATION_JSON).content(json).with(from(clientIp));
    }

    private static final String VALID = """
            {"fullName":"Aysel Məmmədova","email":"aysel@example.com","subject":"Backend track",
             "message":"Salam! Bir sualım var.","locale":"az","website":""}""";

    @Test
    void validMessageIsAccepted() throws Exception {
        mvc.perform(contact(VALID))
                .andExpect(status().isAccepted())
                .andExpect(content().string(""));
        verify(repository).save(any(ContactMessage.class));
    }

    @Test
    void englishMessageIsAccepted() throws Exception {
        mvc.perform(contact(VALID.replace("\"az\"", "\"en\""))).andExpect(status().isAccepted());
    }

    @Test
    void invalidFieldsReturnCodesTheFrontendTranslates() throws Exception {
        mvc.perform(contact("""
                        {"fullName":" A ","email":"nope","subject":"","message":"short","locale":"fr","website":""}"""))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.type").value("urn:devtech:problem:validation"))
                .andExpect(jsonPath("$.status").value(400))
                // Exactly one code per field: the empty subject is "required", not also "tooShort".
                .andExpect(jsonPath("$.errors", hasSize(5)))
                .andExpect(jsonPath("$.errors[*].code", containsInAnyOrder(
                        "fullName.tooShort", "email.invalid", "subject.required", "message.tooShort", "locale.invalid")));
        verify(repository, never()).save(any());
    }

    @Test
    void overlongFieldsAreTooLong() throws Exception {
        mvc.perform(contact(VALID.replace("Backend track", "s".repeat(151))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors", hasSize(1)))
                .andExpect(jsonPath("$.errors[0].field").value("subject"))
                .andExpect(jsonPath("$.errors[0].code").value("subject.tooLong"));
    }

    @Test
    void missingFieldsAreRequired() throws Exception {
        mvc.perform(contact("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].code", containsInAnyOrder(
                        "fullName.required", "email.required", "subject.required", "message.required", "locale.required")));
    }

    @Test
    void filledHoneypotLooksAcceptedButStoresNothing() throws Exception {
        mvc.perform(contact(VALID.replace("\"website\":\"\"", "\"website\":\"http://spam.example\"")))
                .andExpect(status().isAccepted());
        verify(repository, never()).save(any());
    }

    @Test
    void malformedJsonIsAProblem() throws Exception {
        mvc.perform(contact("{not json"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    void fourthMessageIn10MinutesIsRateLimited() throws Exception {
        for (int i = 0; i < 3; i++) {
            mvc.perform(contact(VALID)).andExpect(status().isAccepted());
        }
        mvc.perform(contact(VALID))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().string("Retry-After", "600"))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.type").value("urn:devtech:problem:rate-limited"));
        verify(repository, times(3)).save(any(ContactMessage.class));

        // Another visitor is not affected.
        mvc.perform(post("/api/v1/contact").contentType(MediaType.APPLICATION_JSON).content(VALID)
                        .with(from("192.0.2.200")))
                .andExpect(status().isAccepted());
    }

    @Test
    void oversizedBodyIsRejectedBeforeParsing() throws Exception {
        String huge = VALID.replace("Salam! Bir sualım var.", "x".repeat(20_000));
        mvc.perform(contact(huge))
                .andExpect(status().isContentTooLarge())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.type").value("urn:devtech:problem:payload-too-large"));
        verify(repository, never()).save(any());
    }

    @Test
    void onlyJsonIsAccepted() throws Exception {
        mvc.perform(post("/api/v1/contact").contentType(MediaType.TEXT_PLAIN).content("hello").with(from(clientIp)))
                .andExpect(status().isUnsupportedMediaType());
    }
}
