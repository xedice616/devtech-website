package az.devtech.website.contact;

import az.devtech.website.common.web.RateLimitExceededException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.headers.Header;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/contact")
@Tag(name = "Contact", description = "Website contact form")
public class ContactController {

    private static final Logger log = LoggerFactory.getLogger(ContactController.class);

    private final ContactService service;
    private final ContactRateLimiter rateLimiter;

    public ContactController(ContactService service, ContactRateLimiter rateLimiter) {
        this.service = service;
        this.rateLimiter = rateLimiter;
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(
            summary = "Send a message to the DevTech team",
            description = "Stores the message and notifies the team by email (sent or retried in the background). "
                    + "Validation errors are returned as codes (`<field>.<reason>`), translated by the frontend.")
    @ApiResponse(responseCode = "202", description = "Accepted (also returned, silently, when the honeypot is filled)",
            content = @Content)
    @ApiResponse(responseCode = "400", description = "Invalid fields — `errors: [{field, code}]`",
            content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE))
    @ApiResponse(responseCode = "413", description = "Request body larger than 16 KB",
            content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE))
    @ApiResponse(responseCode = "429", description = "Rate limit: 3 per 10 minutes, 10 per day, per client",
            headers = @Header(name = "Retry-After", description = "Seconds to wait"),
            content = @Content(mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE))
    public ResponseEntity<Void> submit(@RequestBody ContactRequest request, HttpServletRequest http) {
        // The client address; behind the Next.js proxy it comes from X-Forwarded-For (server.forward-headers-strategy).
        String clientIp = http.getRemoteAddr();
        rateLimiter.tryAcquire(clientIp).ifPresent(wait -> {
            log.info("Contact rate limit exceeded; retry in {} s", wait.toSeconds());
            throw new RateLimitExceededException(wait);
        });
        service.submit(request, clientIp);
        return ResponseEntity.accepted().build();
    }
}
