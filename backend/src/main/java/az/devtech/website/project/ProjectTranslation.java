package az.devtech.website.project;

import az.devtech.website.common.persistence.TranslationEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

@Entity
@Immutable
@Table(name = "project_translation")
@AttributeOverride(name = "id.parentId", column = @Column(name = "project_id", nullable = false))
public class ProjectTranslation extends TranslationEntity {

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String summary;

    @Column(nullable = false)
    private String description;

    protected ProjectTranslation() {
    }

    public String getTitle() {
        return title;
    }

    public String getSummary() {
        return summary;
    }

    public String getDescription() {
        return description;
    }
}
