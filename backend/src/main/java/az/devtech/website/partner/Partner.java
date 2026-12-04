package az.devtech.website.partner;

import az.devtech.website.common.persistence.BaseContentEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

import java.util.HashSet;
import java.util.Set;

@Entity
@Immutable
@Table(name = "partner")
public class Partner extends BaseContentEntity {

    @Column(nullable = false)
    private String name;

    @Column(name = "logo_url")
    private String logoUrl;

    @Column(name = "website_url")
    private String websiteUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PartnerTier tier;

    @OneToMany
    @JoinColumn(name = "partner_id", insertable = false, updatable = false)
    private Set<PartnerTranslation> translations = new HashSet<>();

    protected Partner() {
    }

    public String getName() {
        return name;
    }

    public String getLogoUrl() {
        return logoUrl;
    }

    public String getWebsiteUrl() {
        return websiteUrl;
    }

    public PartnerTier getTier() {
        return tier;
    }

    public Set<PartnerTranslation> getTranslations() {
        return translations;
    }
}
