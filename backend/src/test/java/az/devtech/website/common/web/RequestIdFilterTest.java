package az.devtech.website.common.web;

import org.junit.jupiter.api.Test;
import org.slf4j.MDC;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;

class RequestIdFilterTest {

    private final RequestIdFilter filter = new RequestIdFilter();

    /** Runs the filter and returns the id that was in the MDC while the request was handled. */
    private String idDuringRequest(MockHttpServletRequest request, MockHttpServletResponse response) throws Exception {
        AtomicReference<String> seen = new AtomicReference<>();
        filter.doFilter(request, response, (req, res) -> seen.set(MDC.get(RequestIdFilter.MDC_KEY)));
        return seen.get();
    }

    @Test
    void keepsAWellFormedIdFromTheProxy() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/faqs");
        request.addHeader("X-Request-Id", "0f8fad5b-d9cb-469f-a165-70867728950e");
        MockHttpServletResponse response = new MockHttpServletResponse();

        assertThat(idDuringRequest(request, response)).isEqualTo("0f8fad5b-d9cb-469f-a165-70867728950e");
        assertThat(response.getHeader("X-Request-Id")).isEqualTo("0f8fad5b-d9cb-469f-a165-70867728950e");
    }

    @Test
    void generatesAnIdWhenMissing() throws Exception {
        MockHttpServletResponse response = new MockHttpServletResponse();

        String id = idDuringRequest(new MockHttpServletRequest("GET", "/api/v1/faqs"), response);

        assertThat(id).matches("[0-9a-f-]{36}");
        assertThat(response.getHeader("X-Request-Id")).isEqualTo(id);
    }

    @Test
    void replacesMalformedIdsSoTheyCannotInjectIntoLogs() throws Exception {
        for (String bad : new String[] {"short", "line\nbreak-injected-value", "x".repeat(65), "{\"json\":true}xx"}) {
            MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/faqs");
            request.addHeader("X-Request-Id", bad);

            assertThat(idDuringRequest(request, new MockHttpServletResponse())).as(bad).matches("[0-9a-f-]{36}");
        }
    }

    @Test
    void clearsTheMdcAfterTheRequest() throws Exception {
        idDuringRequest(new MockHttpServletRequest("GET", "/api/v1/faqs"), new MockHttpServletResponse());

        assertThat(MDC.get(RequestIdFilter.MDC_KEY)).isNull();
    }
}
