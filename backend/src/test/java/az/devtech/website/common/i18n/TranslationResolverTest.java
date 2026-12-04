package az.devtech.website.common.i18n;

import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class TranslationResolverTest {

    private record Text(Lang lang, String value) implements Translation {
    }

    private static final Text AZ = new Text(Lang.AZ, "Salam");
    private static final Text EN = new Text(Lang.EN, "Hello");

    @Test
    void returnsRequestedLanguageWhenPresent() {
        var resolved = TranslationResolver.resolve(List.of(AZ, EN), Lang.EN).orElseThrow();

        assertThat(resolved.translation()).isEqualTo(EN);
        assertThat(resolved.servedLang()).isEqualTo(Lang.EN);
        assertThat(resolved.isFallback(Lang.EN)).isFalse();
    }

    @Test
    void returnsAzerbaijaniWhenRequested() {
        var resolved = TranslationResolver.resolve(List.of(EN, AZ), Lang.AZ).orElseThrow();

        assertThat(resolved.translation()).isEqualTo(AZ);
        assertThat(resolved.servedLang()).isEqualTo(Lang.AZ);
    }

    @Test
    void fallsBackToAzerbaijaniWhenRequestedTranslationIsMissing() {
        var resolved = TranslationResolver.resolve(List.of(AZ), Lang.EN).orElseThrow();

        assertThat(resolved.translation()).isEqualTo(AZ);
        assertThat(resolved.servedLang()).isEqualTo(Lang.AZ);
        assertThat(resolved.isFallback(Lang.EN)).isTrue();
    }

    @Test
    void returnsEmptyWhenNeitherRequestedNorDefaultExists() {
        assertThat(TranslationResolver.resolve(List.of(EN), Lang.AZ)).isEmpty();
    }

    @Test
    void returnsEmptyForNoTranslations() {
        assertThat(TranslationResolver.resolve(List.<Text>of(), Lang.EN)).isEmpty();
        assertThat(TranslationResolver.<Text>resolve(null, Lang.EN)).isEmpty();
    }

    @Test
    void nullRequestedLanguageMeansDefault() {
        var resolved = TranslationResolver.resolve(List.of(EN, AZ), null).orElseThrow();

        assertThat(resolved.servedLang()).isEqualTo(Lang.AZ);
    }

    @Test
    void ignoresNullEntries() {
        var resolved = TranslationResolver.resolve(Arrays.asList(null, EN), Lang.EN).orElseThrow();

        assertThat(resolved.translation()).isEqualTo(EN);
    }
}
