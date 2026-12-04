package az.devtech.website.partner;

import az.devtech.website.common.i18n.Lang;

/** A partner organization; only {@code description} is translated. */
public record PartnerResponse(
        String slug,
        Lang locale,
        String name,
        String description,
        String logoUrl,
        String websiteUrl,
        PartnerTier tier) {
}
