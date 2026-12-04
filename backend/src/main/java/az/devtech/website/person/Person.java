package az.devtech.website.person;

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
@Table(name = "person")
public class Person extends BaseContentEntity {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PersonCategory category;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "photo_url")
    private String photoUrl;

    @Column(name = "linkedin_url")
    private String linkedinUrl;

    @Column(name = "github_url")
    private String githubUrl;

    @Column(name = "website_url")
    private String websiteUrl;

    @OneToMany
    @JoinColumn(name = "person_id", insertable = false, updatable = false)
    private Set<PersonTranslation> translations = new HashSet<>();

    protected Person() {
    }

    public PersonCategory getCategory() {
        return category;
    }

    public String getFullName() {
        return fullName;
    }

    public String getPhotoUrl() {
        return photoUrl;
    }

    public String getLinkedinUrl() {
        return linkedinUrl;
    }

    public String getGithubUrl() {
        return githubUrl;
    }

    public String getWebsiteUrl() {
        return websiteUrl;
    }

    public Set<PersonTranslation> getTranslations() {
        return translations;
    }
}
