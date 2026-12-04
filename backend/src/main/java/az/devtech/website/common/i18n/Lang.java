package az.devtech.website.common.i18n;

import com.fasterxml.jackson.annotation.JsonValue;

import java.util.Locale;
import java.util.Optional;

/**
 * Supported website languages. {@link #DEFAULT} (Azerbaijani) is also the fallback language
 * when a requested translation is missing.
 */
public enum Lang {

    AZ("az"),
    EN("en");

    public static final Lang DEFAULT = AZ;

    private final String code;

    Lang(String code) {
        this.code = code;
    }

    /** Lowercase ISO 639-1 code as used in URLs, the API and the database ({@code az}, {@code en}). */
    @JsonValue
    public String code() {
        return code;
    }

    /**
     * Parses a language code case-insensitively, ignoring surrounding whitespace.
     *
     * @return the matching language, or empty if the code is {@code null}, blank or unsupported
     */
    public static Optional<Lang> fromCode(String code) {
        if (code == null) {
            return Optional.empty();
        }
        String normalized = code.strip().toLowerCase(Locale.ROOT);
        for (Lang lang : values()) {
            if (lang.code.equals(normalized)) {
                return Optional.of(lang);
            }
        }
        return Optional.empty();
    }
}
