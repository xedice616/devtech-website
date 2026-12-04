package az.devtech.website.common.i18n;

import java.util.Objects;

/**
 * The translation chosen for a response, plus the language actually served.
 * {@code servedLang} differs from the requested language when the fallback was used.
 */
public record ResolvedTranslation<T extends Translation>(T translation, Lang servedLang) {

    public ResolvedTranslation {
        Objects.requireNonNull(translation, "translation");
        Objects.requireNonNull(servedLang, "servedLang");
    }

    public boolean isFallback(Lang requested) {
        return servedLang != requested;
    }
}
