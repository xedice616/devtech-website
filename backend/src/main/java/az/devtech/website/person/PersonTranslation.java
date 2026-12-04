package az.devtech.website.person;

import az.devtech.website.common.persistence.TranslationEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

@Entity
@Immutable
@Table(name = "person_translation")
@AttributeOverride(name = "id.parentId", column = @Column(name = "person_id", nullable = false))
public class PersonTranslation extends TranslationEntity {

    @Column(name = "role_title", nullable = false)
    private String roleTitle;

    @Column
    private String organization;

    @Column
    private String bio;

    protected PersonTranslation() {
    }

    public String getRoleTitle() {
        return roleTitle;
    }

    public String getOrganization() {
        return organization;
    }

    public String getBio() {
        return bio;
    }
}
