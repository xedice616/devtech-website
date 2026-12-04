-- =====================================================================================
-- Content: Find Your Path — learning tracks
-- PLACEHOLDER CONTENT (Phase 2B). Replace with DevTech's real tracks before launch.
-- Every visible title is marked "Nümunə" / "Sample" on purpose.
--
-- How this file works: see docs/CONTENT-GUIDE.md.
--   1. Delete all rows of this area (translations go with them: ON DELETE CASCADE).
--   2. Insert the base rows (language-independent fields).
--   3. Insert translations, joined to the base rows by slug. Each item needs 'az' AND 'en'.
-- =====================================================================================

DELETE FROM learning_track;

INSERT INTO learning_track (slug, display_order, level, technologies, icon_key) VALUES
    ('backend',  10, 'BEGINNER',     ARRAY['Java', 'Spring Boot', 'PostgreSQL'], 'server'),
    ('frontend', 20, 'BEGINNER',     ARRAY['HTML', 'CSS', 'TypeScript', 'React'], 'layout'),
    ('mobile',   30, 'INTERMEDIATE', ARRAY['Kotlin', 'Swift', 'Flutter'],        'smartphone'),
    ('data-ai',  40, 'INTERMEDIATE', ARRAY['Python', 'SQL', 'pandas'],           'chart');

INSERT INTO learning_track_translation (learning_track_id, locale, title, short_description, description, skills)
SELECT t.id, v.locale, v.title, v.short_description, v.description, v.skills
FROM (VALUES
    ('backend', 'az', 'Nümunə: Backend inkişafı',
        'Server tərəfi tətbiqlərin necə qurulduğunu öyrən.',
        'Bu, nümunə mətnidir. Real istiqamət təsviri DevTech komandası tərəfindən əlavə olunacaq.',
        ARRAY['API dizaynı', 'Verilənlər bazası', 'Testləşdirmə']),
    ('backend', 'en', 'Sample: Backend development',
        'Learn how server-side applications are built.',
        'This is placeholder text. The real track description will be added by the DevTech team.',
        ARRAY['API design', 'Databases', 'Testing']),

    ('frontend', 'az', 'Nümunə: Frontend inkişafı',
        'İstifadəçinin gördüyü interfeysləri qur.',
        'Bu, nümunə mətnidir. Real istiqamət təsviri DevTech komandası tərəfindən əlavə olunacaq.',
        ARRAY['Responsiv dizayn', 'Əlçatanlıq', 'Komponentlər']),
    ('frontend', 'en', 'Sample: Frontend development',
        'Build the interfaces people see and use.',
        'This is placeholder text. The real track description will be added by the DevTech team.',
        ARRAY['Responsive design', 'Accessibility', 'Components']),

    ('mobile', 'az', 'Nümunə: Mobil inkişaf',
        'Telefonlar üçün tətbiqlər hazırla.',
        'Bu, nümunə mətnidir. Real istiqamət təsviri DevTech komandası tərəfindən əlavə olunacaq.',
        ARRAY['Mobil UI', 'Offline iş', 'Tətbiq mağazaları']),
    ('mobile', 'en', 'Sample: Mobile development',
        'Create apps for phones.',
        'This is placeholder text. The real track description will be added by the DevTech team.',
        ARRAY['Mobile UI', 'Offline support', 'App stores']),

    ('data-ai', 'az', 'Nümunə: Data və süni intellekt',
        'Verilənlərdən nəticə çıxarmağı öyrən.',
        'Bu, nümunə mətnidir. Real istiqamət təsviri DevTech komandası tərəfindən əlavə olunacaq.',
        ARRAY['Data analizi', 'Vizuallaşdırma', 'Maşın öyrənməsi əsasları']),
    ('data-ai', 'en', 'Sample: Data and AI',
        'Learn to draw conclusions from data.',
        'This is placeholder text. The real track description will be added by the DevTech team.',
        ARRAY['Data analysis', 'Visualization', 'Machine learning basics'])
) AS v (slug, locale, title, short_description, description, skills)
JOIN learning_track t ON t.slug = v.slug;
