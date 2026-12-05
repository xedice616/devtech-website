package az.devtech.website.common.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.UUID;
import java.util.regex.Pattern;

/**
 * Request correlation id: every log line written while handling a request carries {@value #MDC_KEY}, and the
 * response echoes it in {@value #HEADER}.
 *
 * <p>In production Caddy sets {@code X-Request-Id} for every request (overwriting anything the visitor sent) and logs
 * it in its access log; Next.js forwards it on the {@code /api/*} rewrite. So one id links the proxy log line and the
 * backend log lines. A missing or malformed id (anything but 8–64 letters, digits, {@code . _ : -}) is replaced by a
 * new UUID, so the header can never inject arbitrary text into logs.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class RequestIdFilter extends OncePerRequestFilter {

    static final String HEADER = "X-Request-Id";
    static final String MDC_KEY = "http.request.id";

    private static final Pattern VALID_ID = Pattern.compile("[A-Za-z0-9._:-]{8,64}");

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String id = request.getHeader(HEADER);
        if (id == null || !VALID_ID.matcher(id).matches()) {
            id = UUID.randomUUID().toString();
        }
        MDC.put(MDC_KEY, id);
        response.setHeader(HEADER, id);
        try {
            chain.doFilter(request, response);
        } finally {
            MDC.remove(MDC_KEY);
        }
    }
}
