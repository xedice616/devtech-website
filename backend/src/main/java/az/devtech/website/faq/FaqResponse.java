package az.devtech.website.faq;

import az.devtech.website.common.i18n.Lang;
import az.devtech.website.common.i18n.ResolvedTranslation;

/** A FAQ entry in the requested language. */
public record FaqResponse(String slug, Lang locale, String question, String answer) {

    static FaqResponse from(FaqItem item, ResolvedTranslation<FaqItemTranslation> resolved) {
        FaqItemTranslation t = resolved.translation();
        return new FaqResponse(item.getSlug(), resolved.servedLang(), t.getQuestion(), t.getAnswer());
    }
}
