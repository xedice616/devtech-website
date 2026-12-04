package az.devtech.website.common.i18n;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class LangTest {

    @Test
    void defaultIsAzerbaijani() {
        assertThat(Lang.DEFAULT).isEqualTo(Lang.AZ);
    }

    @Test
    void codesAreLowercaseIsoCodes() {
        assertThat(Lang.AZ.code()).isEqualTo("az");
        assertThat(Lang.EN.code()).isEqualTo("en");
    }

    @ParameterizedTest
    @ValueSource(strings = {"az", "AZ", " az ", "Az"})
    void parsesAzerbaijaniCaseInsensitively(String code) {
        assertThat(Lang.fromCode(code)).contains(Lang.AZ);
    }

    @ParameterizedTest
    @ValueSource(strings = {"en", "EN", "\ten\n"})
    void parsesEnglishCaseInsensitively(String code) {
        assertThat(Lang.fromCode(code)).contains(Lang.EN);
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {" ", "fr", "ru", "az-AZ", "english", "e n"})
    void rejectsMissingOrUnsupportedCodes(String code) {
        assertThat(Lang.fromCode(code)).isEmpty();
    }

    @Test
    void converterReturnsLanguageOrThrows() {
        StringToLangConverter converter = new StringToLangConverter();

        assertThat(converter.convert("en")).isEqualTo(Lang.EN);
        assertThatThrownBy(() -> converter.convert("fr"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("fr");
    }
}
