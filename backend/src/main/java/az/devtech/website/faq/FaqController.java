package az.devtech.website.faq;

import az.devtech.website.common.i18n.Lang;
import az.devtech.website.common.web.ApiDocs;
import az.devtech.website.common.web.ContentResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/faqs")
@Tag(name = "FAQ", description = "Frequently asked questions")
public class FaqController {

    private final FaqService service;

    public FaqController(FaqService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "List published FAQ entries", description = "Ordered by display order.")
    public ResponseEntity<List<FaqResponse>> list(
            @Parameter(description = ApiDocs.LANG, schema = @Schema(type = "string", allowableValues = {"az", "en"}))
            @RequestParam(defaultValue = "az") Lang lang) {
        return ContentResponses.ok(service.list(lang));
    }
}
