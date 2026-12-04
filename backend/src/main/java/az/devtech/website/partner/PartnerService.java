package az.devtech.website.partner;

import az.devtech.website.common.i18n.Lang;
import az.devtech.website.common.i18n.ResolvedTranslation;
import az.devtech.website.common.i18n.TranslationResolver;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * Partners differ from other content: the name is a proper noun and the description is optional,
 * so a partner without any translation is still listed (description {@code null}) instead of excluded.
 */
@Service
@Transactional(readOnly = true)
public class PartnerService {

    private final PartnerRepository repository;

    public PartnerService(PartnerRepository repository) {
        this.repository = repository;
    }

    public List<PartnerResponse> list(Lang lang) {
        return repository.findPublishedWithTranslations().stream()
                .map(partner -> toResponse(partner, lang))
                .toList();
    }

    private static PartnerResponse toResponse(Partner partner, Lang lang) {
        Optional<ResolvedTranslation<PartnerTranslation>> resolved =
                TranslationResolver.resolve(partner.getTranslations(), lang);
        return new PartnerResponse(
                partner.getSlug(),
                resolved.map(ResolvedTranslation::servedLang).orElse(lang),
                partner.getName(),
                resolved.map(r -> r.translation().getDescription()).orElse(null),
                partner.getLogoUrl(),
                partner.getWebsiteUrl(),
                partner.getTier());
    }
}
