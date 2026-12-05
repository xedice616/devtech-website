package az.devtech.website.common.web;

import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Unit tests of the body limit, including bodies without {@code Content-Length} (chunked). The real HTTP behaviour
 * with Tomcat's chunked decoding is covered by {@code ChunkedRequestIntegrationTest}.
 */
class RequestBodyLimitFilterTest {

    private final RequestBodyLimitFilter filter = new RequestBodyLimitFilter();

    /** MockHttpServletRequest derives the length from its content; a chunked request has none. */
    private static MockHttpServletRequest chunked(byte[] body) {
        MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/v1/contact") {
            @Override
            public int getContentLength() {
                return -1;
            }

            @Override
            public long getContentLengthLong() {
                return -1;
            }
        };
        request.addHeader("Transfer-Encoding", "chunked");
        request.setContentType("application/json");
        request.setCharacterEncoding("UTF-8");
        request.setContent(body);
        return request;
    }

    private static byte[] bytes(int size) {
        byte[] body = new byte[size];
        java.util.Arrays.fill(body, (byte) 'x');
        return body;
    }

    @Test
    void chunkedBodyOverTheLimitIs413WithoutCallingTheApplication() throws Exception {
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(chunked(bytes(RequestBodyLimitFilter.MAX_BODY_BYTES + 1)), response, chain);

        assertThat(response.getStatus()).isEqualTo(413);
        assertThat(response.getContentType()).startsWith("application/problem+json");
        assertThat(response.getContentAsString()).contains("urn:devtech:problem:payload-too-large");
        assertThat(chain.getRequest()).as("application not called").isNull();
    }

    @Test
    void chunkedBodyAtTheLimitReachesTheApplicationIntact() throws Exception {
        String json = "{\"fullName\":\"Aysel Məmmədova\"}";
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(chunked(json.getBytes(StandardCharsets.UTF_8)), response, chain);

        HttpServletRequest passed = (HttpServletRequest) chain.getRequest();
        assertThat(response.getStatus()).isEqualTo(200);
        assertThat(passed.getInputStream().readAllBytes()).isEqualTo(json.getBytes(StandardCharsets.UTF_8));
        assertThat(passed.getContentLengthLong()).isEqualTo(json.getBytes(StandardCharsets.UTF_8).length);
    }

    @Test
    void exactlyTheLimitIsAccepted() throws Exception {
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(chunked(bytes(RequestBodyLimitFilter.MAX_BODY_BYTES)), new MockHttpServletResponse(), chain);

        assertThat(((HttpServletRequest) chain.getRequest()).getInputStream().readAllBytes())
                .hasSize(RequestBodyLimitFilter.MAX_BODY_BYTES);
    }

    @Test
    void bufferedBodyCanAlsoBeReadAsText() throws Exception {
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(chunked("salam ə".getBytes(StandardCharsets.UTF_8)), new MockHttpServletResponse(), chain);

        assertThat(((HttpServletRequest) chain.getRequest()).getReader().readLine()).isEqualTo("salam ə");
    }

    @Test
    void declaredLengthOverTheLimitIs413() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/v1/contact");
        request.setContent(bytes(RequestBodyLimitFilter.MAX_BODY_BYTES + 1));
        MockHttpServletResponse response = new MockHttpServletResponse();

        filter.doFilter(request, response, new MockFilterChain());

        assertThat(response.getStatus()).isEqualTo(413);
    }

    @Test
    void requestsWithoutBodyAndNonApiPathsPassUntouched() throws Exception {
        MockHttpServletRequest get = new MockHttpServletRequest("GET", "/api/v1/faqs");
        MockFilterChain getChain = new MockFilterChain();
        filter.doFilter(get, new MockHttpServletResponse(), getChain);
        assertThat(getChain.getRequest()).isSameAs(get);

        MockHttpServletRequest health = new MockHttpServletRequest("POST", "/actuator/health");
        health.setContent(bytes(RequestBodyLimitFilter.MAX_BODY_BYTES * 2));
        MockFilterChain healthChain = new MockFilterChain();
        filter.doFilter(health, new MockHttpServletResponse(), healthChain);
        assertThat(healthChain.getRequest()).isSameAs(health);
    }
}
