package az.devtech.website.person;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;

public interface PersonRepository extends JpaRepository<Person, Long> {

    @Query("""
            select distinct p from Person p
            left join fetch p.translations
            where p.published = true
            order by p.displayOrder asc, p.id asc
            """)
    List<Person> findPublishedWithTranslations();

    @Query("""
            select distinct p from Person p
            left join fetch p.translations
            where p.published = true and p.category in :categories
            order by p.displayOrder asc, p.id asc
            """)
    List<Person> findPublishedByCategoriesWithTranslations(Collection<PersonCategory> categories);
}
