package az.devtech.website.project;

import az.devtech.website.common.i18n.ContentLocalizer;
import az.devtech.website.common.i18n.Lang;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ProjectService {

    private final ProjectRepository repository;

    public ProjectService(ProjectRepository repository) {
        this.repository = repository;
    }

    public List<ProjectResponse> list(Lang lang) {
        return ContentLocalizer.localize(
                repository.findPublishedWithTranslations(), Project::getTranslations, lang, ProjectResponse::from);
    }
}
