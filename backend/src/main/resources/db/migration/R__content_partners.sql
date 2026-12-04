-- =====================================================================================
-- Content: Partners
-- PLACEHOLDER CONTENT (Phase 2B). Not real organizations. Replace before launch.
-- Never add a real organization's name or logo without its permission.
-- The description translation is optional; partners without one are still listed.
-- How this file works: see docs/CONTENT-GUIDE.md.
-- =====================================================================================

DELETE FROM partner;

INSERT INTO partner (slug, display_order, name, logo_url, website_url, tier) VALUES
    ('partner-a', 10, '[Placeholder] Partner A', NULL, NULL, 'STRATEGIC'),
    ('partner-b', 20, '[Placeholder] Partner B', NULL, NULL, 'SUPPORTER');

INSERT INTO partner_translation (partner_id, locale, description)
SELECT p.id, v.locale, v.description
FROM (VALUES
    ('partner-a', 'az', 'Bu, nümunə mətnidir.'),
    ('partner-a', 'en', 'This is placeholder text.'),
    ('partner-b', 'az', 'Bu, nümunə mətnidir.'),
    ('partner-b', 'en', 'This is placeholder text.')
) AS v (slug, locale, description)
JOIN partner p ON p.slug = v.slug;
