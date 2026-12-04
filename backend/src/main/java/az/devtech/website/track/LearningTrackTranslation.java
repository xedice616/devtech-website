package az.devtech.website.track;

import az.devtech.website.common.persistence.TranslationEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.List;

@Entity
@Immutable
@Table(name = "learning_track_translation")
@AttributeOverride(name = "id.parentId", column = @Column(name = "learning_track_id", nullable = false))
public class LearningTrackTranslation extends TranslationEntity {

    @Column(nullable = false)
    private String title;

    @Column(name = "short_description", nullable = false)
    private String shortDescription;

    @Column(nullable = false)
    private String description;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(nullable = false, columnDefinition = "text[]")
    private List<String> skills;

    protected LearningTrackTranslation() {
    }

    public String getTitle() {
        return title;
    }

    public String getShortDescription() {
        return shortDescription;
    }

    public String getDescription() {
        return description;
    }

    public List<String> getSkills() {
        return skills;
    }
}
