package az.devtech.website.story;

import az.devtech.website.common.i18n.ContentLocalizer;
import az.devtech.website.common.i18n.Lang;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class StoryService {

    private final StoryRepository repository;

    public StoryService(StoryRepository repository) {
        this.repository = repository;
    }

    /** @param category category to include; {@code null} means both. */
    public List<StoryResponse> list(StoryCategory category, Lang lang) {
        List<Story> stories = category == null
                ? repository.findPublishedWithTranslations()
                : repository.findPublishedByCategoryWithTranslations(category);
        return ContentLocalizer.localize(stories, Story::getTranslations, lang, StoryResponse::from);
    }
}
