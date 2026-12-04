package az.devtech.website.person;

import az.devtech.website.common.i18n.ContentLocalizer;
import az.devtech.website.common.i18n.Lang;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@Transactional(readOnly = true)
public class PersonService {

    private final PersonRepository repository;

    public PersonService(PersonRepository repository) {
        this.repository = repository;
    }

    /** @param categories categories to include; {@code null} or empty means all. */
    public List<PersonResponse> list(Set<PersonCategory> categories, Lang lang) {
        List<Person> people = (categories == null || categories.isEmpty())
                ? repository.findPublishedWithTranslations()
                : repository.findPublishedByCategoriesWithTranslations(categories);
        return ContentLocalizer.localize(people, Person::getTranslations, lang, PersonResponse::from);
    }
}
