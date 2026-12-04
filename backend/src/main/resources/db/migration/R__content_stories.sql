-- =====================================================================================
-- Content: Stories (community activities + member stories)
-- PLACEHOLDER CONTENT (Phase 2B). These events and people are NOT real. Replace before launch.
-- Rules (enforced by the database, see docs/CONTENT-GUIDE.md):
--   ACTIVITY     → activity_type and occurred_on required; translated location
--   MEMBER_STORY → subject_name required, activity_type must be NULL; translated subject_role
-- =====================================================================================

DELETE FROM story;

INSERT INTO story (slug, display_order, category, cover_image_url, external_url, occurred_on, activity_type,
                   subject_name, subject_photo_url) VALUES
    ('sample-workshop',     10, 'ACTIVITY',     NULL, NULL, DATE '2026-10-15', 'WORKSHOP',  NULL, NULL),
    ('sample-hackathon',    20, 'ACTIVITY',     NULL, NULL, DATE '2026-06-20', 'HACKATHON', NULL, NULL),
    ('sample-member-story', 10, 'MEMBER_STORY', NULL, NULL, NULL,              NULL,        '[Placeholder] Member', NULL);

INSERT INTO story_translation (story_id, locale, title, summary, body, location, subject_role)
SELECT s.id, v.locale, v.title, v.summary, v.body, v.location, v.subject_role
FROM (VALUES
    ('sample-workshop', 'az', 'Nümunə: Seminar', 'Qısa nümunə xülasə.', 'Bu, nümunə mətnidir.', 'Nümunə məkan', NULL),
    ('sample-workshop', 'en', 'Sample: Workshop', 'A short placeholder summary.', 'This is placeholder text.', 'Sample venue', NULL),
    ('sample-hackathon', 'az', 'Nümunə: Hakaton', 'Qısa nümunə xülasə.', 'Bu, nümunə mətnidir.', 'Nümunə məkan', NULL),
    ('sample-hackathon', 'en', 'Sample: Hackathon', 'A short placeholder summary.', 'This is placeholder text.', 'Sample venue', NULL),
    ('sample-member-story', 'az', 'Nümunə: Üzv hekayəsi', 'Qısa nümunə xülasə.', 'Bu, nümunə mətnidir.', NULL, 'Nümunə rol'),
    ('sample-member-story', 'en', 'Sample: Member story', 'A short placeholder summary.', 'This is placeholder text.', NULL, 'Sample role')
) AS v (slug, locale, title, summary, body, location, subject_role)
JOIN story s ON s.slug = v.slug;
