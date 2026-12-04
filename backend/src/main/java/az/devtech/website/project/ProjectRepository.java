package az.devtech.website.project;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    @Query("""
            select distinct p from Project p
            left join fetch p.translations
            where p.published = true
            order by p.displayOrder asc, p.id asc
            """)
    List<Project> findPublishedWithTranslations();
}
