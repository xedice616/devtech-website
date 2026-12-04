-- =====================================================================================
-- Content: FAQ
-- PLACEHOLDER CONTENT (Phase 2B). Questions are examples; answers are NOT official policy.
-- Replace with answers approved by the DevTech team before launch.
-- How this file works: see docs/CONTENT-GUIDE.md.
-- =====================================================================================

DELETE FROM faq_item;

INSERT INTO faq_item (slug, display_order) VALUES
    ('who-can-join',  10),
    ('is-it-free',    20),
    ('how-to-start',  30);

INSERT INTO faq_item_translation (faq_item_id, locale, question, answer)
SELECT f.id, v.locale, v.question, v.answer
FROM (VALUES
    ('who-can-join', 'az', 'Nümunə sual: Kim qoşula bilər?', 'Nümunə cavab. Rəsmi cavab DevTech komandası tərəfindən əlavə olunacaq.'),
    ('who-can-join', 'en', 'Sample question: Who can join?', 'Placeholder answer. The official answer will be added by the DevTech team.'),
    ('is-it-free',   'az', 'Nümunə sual: İştirak ödənişlidirmi?', 'Nümunə cavab. Rəsmi cavab DevTech komandası tərəfindən əlavə olunacaq.'),
    ('is-it-free',   'en', 'Sample question: Is participation paid?', 'Placeholder answer. The official answer will be added by the DevTech team.'),
    ('how-to-start', 'az', 'Nümunə sual: Necə başlaya bilərəm?', 'Nümunə cavab. Rəsmi cavab DevTech komandası tərəfindən əlavə olunacaq.'),
    ('how-to-start', 'en', 'Sample question: How can I get started?', 'Placeholder answer. The official answer will be added by the DevTech team.')
) AS v (slug, locale, question, answer)
JOIN faq_item f ON f.slug = v.slug;
