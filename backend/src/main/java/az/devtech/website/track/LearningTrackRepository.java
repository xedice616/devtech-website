package az.devtech.website.track;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface LearningTrackRepository extends JpaRepository<LearningTrack, Long> {

    /** Published tracks with all their translations (at most one per language) in one query. */
    @Query("""
            select distinct t from LearningTrack t
            left join fetch t.translations
            where t.published = true
            order by t.displayOrder asc, t.id asc
            """)
    List<LearningTrack> findPublishedWithTranslations();
}
