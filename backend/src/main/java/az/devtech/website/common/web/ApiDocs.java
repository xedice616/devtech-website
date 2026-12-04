package az.devtech.website.common.web;

/** Shared OpenAPI description texts. */
public final class ApiDocs {

    public static final String LANG = "Content language: az | en. Missing → az. Unsupported → 400 (lang.invalid). "
            + "Items without a translation in this language fall back to az; each item's `locale` shows the served language.";

    private ApiDocs() {
    }
}
