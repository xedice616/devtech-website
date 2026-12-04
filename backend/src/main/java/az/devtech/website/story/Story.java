package az.devtech.website.story;

import az.devtech.website.common.persistence.BaseContentEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

/** A community activity or a member story; the DB enforces which fields each category requires. */
@Entity
@Immutable
@Table(name = "story")
public class Story extends BaseContentEntity {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StoryCategory category;

    @Column(name = "cover_image_url")
    private String coverImageUrl;

    @Column(name = "external_url")
    private String externalUrl;

    @Column(name = "occurred_on")
    private LocalDate occurredOn;

    @Enumerated(EnumType.STRING)
    @Column(name = "activity_type")
    private ActivityType activityType;

    @Column(name = "subject_name")
    private String subjectName;

    @Column(name = "subject_photo_url")
    private String subjectPhotoUrl;

    @OneToMany
    @JoinColumn(name = "story_id", insertable = false, updatable = false)
    private Set<StoryTranslation> translations = new HashSet<>();

    protected Story() {
    }

    public StoryCategory getCategory() {
        return category;
    }

    public String getCoverImageUrl() {
        return coverImageUrl;
    }

    public String getExternalUrl() {
        return externalUrl;
    }

    public LocalDate getOccurredOn() {
        return occurredOn;
    }

    public ActivityType getActivityType() {
        return activityType;
    }

    public String getSubjectName() {
        return subjectName;
    }

    public String getSubjectPhotoUrl() {
        return subjectPhotoUrl;
    }

    public Set<StoryTranslation> getTranslations() {
        return translations;
    }
}
