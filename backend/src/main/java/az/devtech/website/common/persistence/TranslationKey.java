package az.devtech.website.common.persistence;

import az.devtech.website.common.i18n.Lang;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;

/**
 * Composite primary key of every {@code *_translation} table: {@code (parent_id, locale)}.
 * Each translation entity renames {@code parentId} with {@code @AttributeOverride}
 * (e.g. {@code learning_track_id}).
 */
@Embeddable
public class TranslationKey implements Serializable {

    @Column(name = "parent_id", nullable = false)
    private Long parentId;

    @Column(name = "locale", nullable = false)
    private String locale;

    protected TranslationKey() {
    }

    public Long getParentId() {
        return parentId;
    }

    public String getLocale() {
        return locale;
    }

    /** The translation's language. The database CHECK constraint guarantees a supported code. */
    public Lang lang() {
        return Lang.fromCode(locale)
                .orElseThrow(() -> new IllegalStateException("Unsupported locale in database: " + locale));
    }

    @Override
    public boolean equals(Object o) {
        return this == o || (o instanceof TranslationKey other
                && Objects.equals(parentId, other.parentId)
                && Objects.equals(locale, other.locale));
    }

    @Override
    public int hashCode() {
        return Objects.hash(parentId, locale);
    }
}
