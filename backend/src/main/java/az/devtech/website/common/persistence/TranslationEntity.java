package az.devtech.website.common.persistence;

import az.devtech.website.common.i18n.Lang;
import az.devtech.website.common.i18n.Translation;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.MappedSuperclass;

/** Base class for {@code *_translation} entities: composite key plus the {@link Translation} contract. */
@MappedSuperclass
public abstract class TranslationEntity implements Translation {

    @EmbeddedId
    private TranslationKey id;

    protected TranslationEntity() {
    }

    public TranslationKey getId() {
        return id;
    }

    @Override
    public Lang lang() {
        return id.lang();
    }

    @Override
    public boolean equals(Object o) {
        return this == o || (o != null && getClass() == o.getClass() && id != null
                && id.equals(((TranslationEntity) o).id));
    }

    @Override
    public int hashCode() {
        return id != null ? id.hashCode() : 0;
    }
}
