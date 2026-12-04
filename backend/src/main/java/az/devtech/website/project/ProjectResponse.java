package az.devtech.website.project;

import az.devtech.website.common.i18n.Lang;
import az.devtech.website.common.i18n.ResolvedTranslation;

import java.util.List;

/** A community project in the requested language. */
public record ProjectResponse(
        String slug,
        Lang locale,
        String title,
        String summary,
        String description,
        ProjectStatus status,
        List<String> techStack,
        String coverImageUrl,
        String repoUrl,
        String liveUrl,
        Integer year) {

    static ProjectResponse from(Project project, ResolvedTranslation<ProjectTranslation> resolved) {
        ProjectTranslation t = resolved.translation();
        return new ProjectResponse(
                project.getSlug(),
                resolved.servedLang(),
                t.getTitle(),
                t.getSummary(),
                t.getDescription(),
                project.getStatus(),
                List.copyOf(project.getTechStack()),
                project.getCoverImageUrl(),
                project.getRepoUrl(),
                project.getLiveUrl(),
                project.getYear() != null ? project.getYear().intValue() : null);
    }
}
