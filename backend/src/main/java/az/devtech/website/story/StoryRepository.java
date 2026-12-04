package az.devtech.website.story;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface StoryRepository extends JpaRepository<Story, Long> {

    /** Mixed feed: newest activities first; undated member stories after them, by display order. */
    @Query("""
            select distinct s from Story s
            left join fetch s.translations
            where s.published = true
            order by s.occurredOn desc nulls last, s.displayOrder asc, s.id asc
            """)
    List<Story> findPublishedWithTranslations();

    @Query("""
            select distinct s from Story s
            left join fetch s.translations
            where s.published = true and s.category = :category
            order by s.displayOrder asc, s.id asc
            """)
    List<Story> findPublishedByCategoryWithTranslations(StoryCategory category);
}
