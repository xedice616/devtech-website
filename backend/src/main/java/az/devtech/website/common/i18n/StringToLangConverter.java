package az.devtech.website.common.i18n;

import org.springframework.core.convert.converter.Converter;
import org.springframework.stereotype.Component;

/**
 * Converts request parameters such as {@code ?lang=en} to {@link Lang}.
 * Unsupported values raise an exception that the global handler turns into a {@code 400} response.
 * A missing parameter is handled by the endpoint's default value ({@code az}).
 */
@Component
public class StringToLangConverter implements Converter<String, Lang> {

    @Override
    public Lang convert(String source) {
        return Lang.fromCode(source)
                .orElseThrow(() -> new IllegalArgumentException("Unsupported language: " + source));
    }
}
