package az.devtech.website.story;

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
@RequestMapping("/api/v1/stories")
@Tag(name = "Stories", description = "Community activities and member stories")
public class StoryController {

    private final StoryService service;

    public StoryController(StoryService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "List published stories",
            description = "With a category: display order. Without: occurredOn descending "
                    + "(undated member stories last), then display order.")
    public ResponseEntity<List<StoryResponse>> list(
            @Parameter(description = "Optional filter; omitted → both. Unknown value → 400 (category.invalid).")
            @RequestParam(required = false) StoryCategory category,
            @Parameter(description = ApiDocs.LANG, schema = @Schema(type = "string", allowableValues = {"az", "en"}))
            @RequestParam(defaultValue = "az") Lang lang) {
        return ContentResponses.ok(service.list(category, lang));
    }
}
