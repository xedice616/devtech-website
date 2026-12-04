package az.devtech.website.common.i18n;

/**
 * A translated text record that belongs to exactly one language
 * (implemented by the {@code *_translation} entities).
 */
public interface Translation {

    Lang lang();
}
