package az.devtech.website.partner;

import az.devtech.website.common.persistence.TranslationEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

@Entity
@Immutable
@Table(name = "partner_translation")
@AttributeOverride(name = "id.parentId", column = @Column(name = "partner_id", nullable = false))
public class PartnerTranslation extends TranslationEntity {

    @Column
    private String description;

    protected PartnerTranslation() {
    }

    public String getDescription() {
        return description;
    }
}
