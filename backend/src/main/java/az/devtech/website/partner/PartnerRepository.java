package az.devtech.website.partner;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PartnerRepository extends JpaRepository<Partner, Long> {

    @Query("""
            select distinct p from Partner p
            left join fetch p.translations
            where p.published = true
            order by p.displayOrder asc, p.id asc
            """)
    List<Partner> findPublishedWithTranslations();
}
