package az.devtech.website.common.i18n;

import java.util.Collection;
import java.util.Optional;

/**
 * Picks the translation to serve for a requested language.
 *
 * <ol>
 *   <li>The translation in the requested language, if present.</li>
 *   <li>Otherwise the {@link Lang#DEFAULT} (Azerbaijani) translation — the fallback.</li>
 *   <li>Otherwise nothing: the caller must exclude the item from the response.</li>
 * </ol>
 *
 * See docs/ARCHITECTURE.md §7 ("Missing translations").
 */
public final class TranslationResolver {

    private TranslationResolver() {
    }

    public static <T extends Translation> Optional<ResolvedTranslation<T>> resolve(
            Collection<? extends T> translations, Lang requested) {

        if (translations == null || translations.isEmpty()) {
            return Optional.empty();
        }
        Lang wanted = requested != null ? requested : Lang.DEFAULT;

        return TranslationResolver.<T>find(translations, wanted)
                .or(() -> TranslationResolver.<T>find(translations, Lang.DEFAULT))
                .map(t -> new ResolvedTranslation<>(t, t.lang()));
    }

    private static <T extends Translation> Optional<T> find(Collection<? extends T> translations, Lang lang) {
        for (T translation : translations) {
            if (translation != null && translation.lang() == lang) {
                return Optional.of(translation);
            }
        }
        return Optional.empty();
    }
}
