package az.devtech.website.track;

import az.devtech.website.common.persistence.BaseContentEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Immutable
@Table(name = "learning_track")
public class LearningTrack extends BaseContentEntity {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TrackLevel level;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(nullable = false, columnDefinition = "text[]")
    private List<String> technologies;

    @Column(name = "icon_key")
    private String iconKey;

    @OneToMany
    @JoinColumn(name = "learning_track_id", insertable = false, updatable = false)
    private Set<LearningTrackTranslation> translations = new HashSet<>();

    protected LearningTrack() {
    }

    public TrackLevel getLevel() {
        return level;
    }

    public List<String> getTechnologies() {
        return technologies;
    }

    public String getIconKey() {
        return iconKey;
    }

    public Set<LearningTrackTranslation> getTranslations() {
        return translations;
    }
}
