package az.devtech.website.person;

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
import java.util.Set;

@RestController
@RequestMapping("/api/v1/people")
@Tag(name = "People", description = "Team, mentors and speakers")
public class PersonController {

    private final PersonService service;

    public PersonController(PersonService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "List published people",
            description = "Ordered by display order. Team section: category=TEAM; "
                    + "Mentors & Speakers section: category=MENTOR,SPEAKER.")
    public ResponseEntity<List<PersonResponse>> list(
            @Parameter(description = "Optional filter; comma-separated or repeated. Unknown value → 400 (category.invalid).")
            @RequestParam(required = false) Set<PersonCategory> category,
            @Parameter(description = ApiDocs.LANG, schema = @Schema(type = "string", allowableValues = {"az", "en"}))
            @RequestParam(defaultValue = "az") Lang lang) {
        return ContentResponses.ok(service.list(category, lang));
    }
}
