package az.devtech.website.story;

import az.devtech.website.common.i18n.Lang;
import az.devtech.website.common.i18n.ResolvedTranslation;

import java.time.LocalDate;

/** An activity or member story in the requested language; fields of the other category are null. */
public record StoryResponse(
        String slug,
        Lang locale,
        StoryCategory category,
        String title,
        String summary,
        String body,
        LocalDate occurredOn,
        String coverImageUrl,
        String externalUrl,
        ActivityType activityType,
        String location,
        String subjectName,
        String subjectRole,
        String subjectPhotoUrl) {

    static StoryResponse from(Story story, ResolvedTranslation<StoryTranslation> resolved) {
        StoryTranslation t = resolved.translation();
        return new StoryResponse(
                story.getSlug(),
                resolved.servedLang(),
                story.getCategory(),
                t.getTitle(),
                t.getSummary(),
                t.getBody(),
                story.getOccurredOn(),
                story.getCoverImageUrl(),
                story.getExternalUrl(),
                story.getActivityType(),
                t.getLocation(),
                story.getSubjectName(),
                t.getSubjectRole(),
                story.getSubjectPhotoUrl());
    }
}
