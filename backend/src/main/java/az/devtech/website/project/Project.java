package az.devtech.website.project;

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
@Table(name = "project")
public class Project extends BaseContentEntity {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ProjectStatus status;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "tech_stack", nullable = false, columnDefinition = "text[]")
    private List<String> techStack;

    @Column(name = "cover_image_url")
    private String coverImageUrl;

    @Column(name = "repo_url")
    private String repoUrl;

    @Column(name = "live_url")
    private String liveUrl;

    @Column
    private Short year;

    @OneToMany
    @JoinColumn(name = "project_id", insertable = false, updatable = false)
    private Set<ProjectTranslation> translations = new HashSet<>();

    protected Project() {
    }

    public ProjectStatus getStatus() {
        return status;
    }

    public List<String> getTechStack() {
        return techStack;
    }

    public String getCoverImageUrl() {
        return coverImageUrl;
    }

    public String getRepoUrl() {
        return repoUrl;
    }

    public String getLiveUrl() {
        return liveUrl;
    }

    public Short getYear() {
        return year;
    }

    public Set<ProjectTranslation> getTranslations() {
        return translations;
    }
}
