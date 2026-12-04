package az.devtech.website.project;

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
@RequestMapping("/api/v1/projects")
@Tag(name = "Projects", description = "Community projects")
public class ProjectController {

    private final ProjectService service;

    public ProjectController(ProjectService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "List published projects", description = "Ordered by display order.")
    public ResponseEntity<List<ProjectResponse>> list(
            @Parameter(description = ApiDocs.LANG, schema = @Schema(type = "string", allowableValues = {"az", "en"}))
            @RequestParam(defaultValue = "az") Lang lang) {
        return ContentResponses.ok(service.list(lang));
    }
}
