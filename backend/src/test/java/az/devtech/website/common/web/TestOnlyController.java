package az.devtech.website.common.web;

import az.devtech.website.common.i18n.Lang;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Exists only in test sources to exercise the global exception handler and the {@code ?lang=} converter
 * before real endpoints exist. Not part of the application.
 */
@RestController
@RequestMapping("/test-only")
class TestOnlyController {

    record SampleRequest(
            @NotBlank @Size(min = 2, max = 100) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 10, max = 5000) String message) {
    }

    @GetMapping("/lang")
    Map<String, Lang> lang(@RequestParam(defaultValue = "az") Lang lang) {
        return Map.of("lang", lang);
    }

    @PostMapping("/validate")
    Map<String, String> validate(@Valid @RequestBody SampleRequest request) {
        return Map.of("status", "ok");
    }

    @GetMapping("/boom")
    void boom() {
        throw new IllegalStateException("secret internal detail");
    }
}
