package az.devtech.website.faq;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface FaqItemRepository extends JpaRepository<FaqItem, Long> {

    @Query("""
            select distinct f from FaqItem f
            left join fetch f.translations
            where f.published = true
            order by f.displayOrder asc, f.id asc
            """)
    List<FaqItem> findPublishedWithTranslations();
}
