-- =====================================================================================
-- Content: Team, Mentors & Speakers
-- PLACEHOLDER CONTENT (Phase 2B). These are NOT real people. Replace before launch.
-- No photos or profile links are set: never add a real person without their consent.
-- How this file works: see docs/CONTENT-GUIDE.md.
-- =====================================================================================

DELETE FROM person;

INSERT INTO person (slug, display_order, category, full_name, photo_url, linkedin_url, github_url, website_url) VALUES
    ('team-member-1', 10, 'TEAM',    '[Placeholder] Team Member 1', NULL, NULL, NULL, NULL),
    ('team-member-2', 20, 'TEAM',    '[Placeholder] Team Member 2', NULL, NULL, NULL, NULL),
    ('mentor-1',      10, 'MENTOR',  '[Placeholder] Mentor 1',      NULL, NULL, NULL, NULL),
    ('speaker-1',     20, 'SPEAKER', '[Placeholder] Speaker 1',     NULL, NULL, NULL, NULL);

INSERT INTO person_translation (person_id, locale, role_title, organization, bio)
SELECT p.id, v.locale, v.role_title, v.organization, v.bio
FROM (VALUES
    ('team-member-1', 'az', 'Nümunə vəzifə', NULL, 'Bu, nümunə mətnidir.'),
    ('team-member-1', 'en', 'Sample role',   NULL, 'This is placeholder text.'),
    ('team-member-2', 'az', 'Nümunə vəzifə', NULL, 'Bu, nümunə mətnidir.'),
    ('team-member-2', 'en', 'Sample role',   NULL, 'This is placeholder text.'),
    ('mentor-1',      'az', 'Nümunə mentor', 'Nümunə təşkilat',  'Bu, nümunə mətnidir.'),
    ('mentor-1',      'en', 'Sample mentor', 'Sample organization', 'This is placeholder text.'),
    ('speaker-1',     'az', 'Nümunə spiker', 'Nümunə təşkilat',  'Bu, nümunə mətnidir.'),
    ('speaker-1',     'en', 'Sample speaker', 'Sample organization', 'This is placeholder text.')
) AS v (slug, locale, role_title, organization, bio)
JOIN person p ON p.slug = v.slug;
