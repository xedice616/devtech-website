package az.devtech.website.contact;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class IpHasherTest {

    private static IpHasher hasher(String salt) {
        return new IpHasher(new ContactProperties(null, null, salt));
    }

    @Test
    void hashIsStableHexSha256AndNeverTheAddress() {
        String hash = hasher("salt").hash("203.0.113.7");
        assertThat(hash).hasSize(64).matches("[0-9a-f]+").doesNotContain("203.0.113.7");
        assertThat(hasher("salt").hash("203.0.113.7")).isEqualTo(hash);
        assertThat(hasher("salt").hash("203.0.113.8")).isNotEqualTo(hash);
    }

    @Test
    void differentSaltGivesDifferentHash() {
        assertThat(hasher("one").hash("203.0.113.7")).isNotEqualTo(hasher("two").hash("203.0.113.7"));
    }

    @Test
    void storesNothingWithoutSaltOrAddress() {
        assertThat(hasher("").hash("203.0.113.7")).isNull();
        assertThat(hasher(null).hash("203.0.113.7")).isNull();
        assertThat(hasher("salt").hash(null)).isNull();
    }
}
