package az.devtech.website.common.i18n;

import az.devtech.website.common.persistence.BaseContentEntity;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Function;

/**
 * Applies {@link TranslationResolver} to a list of content items, preserving order.
 * Items without a translation in the requested language or in {@link Lang#DEFAULT} are excluded and logged
 * (docs/ARCHITECTURE.md §7 "Missing translations", rule 3).
 */
public final class ContentLocalizer {

    private static final Logger log = LoggerFactory.getLogger(ContentLocalizer.class);

    private ContentLocalizer() {
    }

    public static <E extends BaseContentEntity, T extends Translation, R> List<R> localize(
            List<E> items,
            Function<E, Collection<T>> translations,
            Lang lang,
            BiFunction<E, ResolvedTranslation<T>, R> mapper) {

        List<R> result = new ArrayList<>(items.size());
        for (E item : items) {
            TranslationResolver.resolve(translations.apply(item), lang).ifPresentOrElse(
                    resolved -> result.add(mapper.apply(item, resolved)),
                    () -> log.warn("Excluding {} '{}' from response: no '{}' or '{}' translation",
                            item.getClass().getSimpleName(), item.getSlug(), lang.code(), Lang.DEFAULT.code()));
        }
        return result;
    }
}
