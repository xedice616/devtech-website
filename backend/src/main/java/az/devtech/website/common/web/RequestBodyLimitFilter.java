package az.devtech.website.common.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Rejects API request bodies larger than {@value #MAX_BODY_BYTES} bytes with {@code 413} before they are read
 * (ARCHITECTURE §13: "request body limit ~16 KB"). A maximal valid contact message (5000 characters, Azerbaijani
 * letters taking up to 2 bytes in UTF-8) plus the other fields stays around 11 KB, so 16 KB never rejects a real one.
 *
 * <p>The check uses {@code Content-Length}, which browsers and the Next.js proxy always send for these requests;
 * a chunked body without a length is still bounded by the field limits during validation.
 */
@Component
public class RequestBodyLimitFilter extends OncePerRequestFilter {

    static final long MAX_BODY_BYTES = 16 * 1024;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if (request.getContentLengthLong() > MAX_BODY_BYTES) {
            response.setStatus(HttpStatus.CONTENT_TOO_LARGE.value());
            response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
            response.setCharacterEncoding(StandardCharsets.UTF_8.name());
            response.getWriter().write("""
                    {"type":"%s","title":"Payload too large","status":413,"detail":"The request body is too large."}"""
                    .formatted(ProblemTypes.PAYLOAD_TOO_LARGE));
            return;
        }
        chain.doFilter(request, response);
    }
}
