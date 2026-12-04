package az.devtech.website.track;

import az.devtech.website.common.i18n.Lang;
import az.devtech.website.common.i18n.ResolvedTranslation;

import java.util.List;

/** A learning track in the requested language (Find Your Path). */
public record TrackResponse(
        String slug,
        Lang locale,
        String title,
        String shortDescription,
        String description,
        List<String> skills,
        TrackLevel level,
        List<String> technologies,
        String iconKey) {

    static TrackResponse from(LearningTrack track, ResolvedTranslation<LearningTrackTranslation> resolved) {
        LearningTrackTranslation t = resolved.translation();
        return new TrackResponse(
                track.getSlug(),
                resolved.servedLang(),
                t.getTitle(),
                t.getShortDescription(),
                t.getDescription(),
                List.copyOf(t.getSkills()),
                track.getLevel(),
                List.copyOf(track.getTechnologies()),
                track.getIconKey());
    }
}
