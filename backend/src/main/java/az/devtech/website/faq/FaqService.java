package az.devtech.website.faq;

import az.devtech.website.common.i18n.ContentLocalizer;
import az.devtech.website.common.i18n.Lang;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class FaqService {

    private final FaqItemRepository repository;

    public FaqService(FaqItemRepository repository) {
        this.repository = repository;
    }

    public List<FaqResponse> list(Lang lang) {
        return ContentLocalizer.localize(
                repository.findPublishedWithTranslations(), FaqItem::getTranslations, lang, FaqResponse::from);
    }
}
