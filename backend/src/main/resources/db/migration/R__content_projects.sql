-- =====================================================================================
-- Content: Projects
-- PLACEHOLDER CONTENT (Phase 2B). Not real DevTech projects. Replace before launch.
-- No repository or live URLs are set on purpose.
-- How this file works: see docs/CONTENT-GUIDE.md.
-- =====================================================================================

DELETE FROM project;

INSERT INTO project (slug, display_order, status, tech_stack, cover_image_url, repo_url, live_url, year) VALUES
    ('sample-project-1', 10, 'ACTIVE',         ARRAY['Java', 'Spring Boot', 'PostgreSQL'], NULL, NULL, NULL, 2026),
    ('sample-project-2', 20, 'IN_DEVELOPMENT', ARRAY['TypeScript', 'Next.js'],             NULL, NULL, NULL, 2026);

INSERT INTO project_translation (project_id, locale, title, summary, description)
SELECT p.id, v.locale, v.title, v.summary, v.description
FROM (VALUES
    ('sample-project-1', 'az', 'Nümunə layihə 1', 'Qısa nümunə xülasə.',
        'Bu, nümunə mətnidir. Real layihə təsviri DevTech komandası tərəfindən əlavə olunacaq.'),
    ('sample-project-1', 'en', 'Sample project 1', 'A short placeholder summary.',
        'This is placeholder text. The real project description will be added by the DevTech team.'),
    ('sample-project-2', 'az', 'Nümunə layihə 2', 'Qısa nümunə xülasə.',
        'Bu, nümunə mətnidir. Real layihə təsviri DevTech komandası tərəfindən əlavə olunacaq.'),
    ('sample-project-2', 'en', 'Sample project 2', 'A short placeholder summary.',
        'This is placeholder text. The real project description will be added by the DevTech team.')
) AS v (slug, locale, title, summary, description)
JOIN project p ON p.slug = v.slug;
