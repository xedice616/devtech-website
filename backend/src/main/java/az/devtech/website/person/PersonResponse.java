package az.devtech.website.person;

import az.devtech.website.common.i18n.Lang;
import az.devtech.website.common.i18n.ResolvedTranslation;

/** A team member, mentor or speaker in the requested language. */
public record PersonResponse(
        String slug,
        Lang locale,
        PersonCategory category,
        String fullName,
        String roleTitle,
        String organization,
        String bio,
        String photoUrl,
        String linkedinUrl,
        String githubUrl,
        String websiteUrl) {

    static PersonResponse from(Person person, ResolvedTranslation<PersonTranslation> resolved) {
        PersonTranslation t = resolved.translation();
        return new PersonResponse(
                person.getSlug(),
                resolved.servedLang(),
                person.getCategory(),
                person.getFullName(),
                t.getRoleTitle(),
                t.getOrganization(),
                t.getBio(),
                person.getPhotoUrl(),
                person.getLinkedinUrl(),
                person.getGithubUrl(),
                person.getWebsiteUrl());
    }
}
