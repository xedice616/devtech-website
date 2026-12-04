package az.devtech.website.story;

import az.devtech.website.common.persistence.TranslationEntity;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

@Entity
@Immutable
@Table(name = "story_translation")
@AttributeOverride(name = "id.parentId", column = @Column(name = "story_id", nullable = false))
public class StoryTranslation extends TranslationEntity {

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String summary;

    @Column
    private String body;

    @Column
    private String location;

    @Column(name = "subject_role")
    private String subjectRole;

    protected StoryTranslation() {
    }

    public String getTitle() {
        return title;
    }

    public String getSummary() {
        return summary;
    }

    public String getBody() {
        return body;
    }

    public String getLocation() {
        return location;
    }

    public String getSubjectRole() {
        return subjectRole;
    }
}
