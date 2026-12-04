package az.devtech.website.track;

import az.devtech.website.common.i18n.ContentLocalizer;
import az.devtech.website.common.i18n.Lang;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class TrackService {

    private final LearningTrackRepository repository;

    public TrackService(LearningTrackRepository repository) {
        this.repository = repository;
    }

    public List<TrackResponse> list(Lang lang) {
        return ContentLocalizer.localize(
                repository.findPublishedWithTranslations(),
                LearningTrack::getTranslations,
                lang,
                TrackResponse::from);
    }
}
