-- ============================================================
-- seed.sql — Built-in templates and sticker library
-- Run with service role key (bypasses RLS).
-- Sticker URLs use Twemoji SVGs (Apache 2.0, hosted on jsDelivr CDN).
-- ============================================================

-- ────────────────────────────────────────────────
-- TEMPLATES (6 starter layouts)
-- layout_json.zones: array of { id, label, hint, x, y, width, height }
-- All positions/sizes are percentages of the canvas (0–100).
-- Canvas aspect ratio is 3:4 (portrait).
-- ────────────────────────────────────────────────

INSERT INTO templates (id, name, description, is_system, sort_order, layout_json) VALUES

-- 1. Classic Portrait: large photo + journaling strip
(
  '00000000-0000-0000-0000-000000000001',
  'Classic Portrait',
  'One large photo with a journaling strip below',
  true, 1,
  '{
    "backgroundColor": "#fdfaf6",
    "backgroundPattern": "plain",
    "zones": [
      { "id": "photo", "label": "Photo", "hint": "photo",
        "x": 5, "y": 5, "width": 90, "height": 58 },
      { "id": "journaling", "label": "Journal", "hint": "journaling",
        "x": 5, "y": 67, "width": 90, "height": 28 }
    ]
  }'::jsonb
),

-- 2. Three Photo Grid: row of photos + journaling below
(
  '00000000-0000-0000-0000-000000000002',
  'Three-Photo Grid',
  'Three equal photos across the top, journaling below',
  true, 2,
  '{
    "backgroundColor": "#fef9f4",
    "backgroundPattern": "plain",
    "zones": [
      { "id": "photo1", "label": "Photo 1", "hint": "photo",
        "x": 3, "y": 5, "width": 29, "height": 38 },
      { "id": "photo2", "label": "Photo 2", "hint": "photo",
        "x": 35.5, "y": 5, "width": 29, "height": 38 },
      { "id": "photo3", "label": "Photo 3", "hint": "photo",
        "x": 68, "y": 5, "width": 29, "height": 38 },
      { "id": "journaling", "label": "Journal", "hint": "journaling",
        "x": 5, "y": 47, "width": 90, "height": 46 }
    ]
  }'::jsonb
),

-- 3. Pocket Pages: 6 equal pockets (Project Life style)
(
  '00000000-0000-0000-0000-000000000003',
  'Pocket Pages',
  'Six equal pockets for photos, cards, and notes',
  true, 3,
  '{
    "backgroundColor": "#f0fdf4",
    "backgroundPattern": "plain",
    "zones": [
      { "id": "pocket1", "label": "Pocket 1", "hint": "any",
        "x": 3, "y": 3, "width": 44, "height": 29 },
      { "id": "pocket2", "label": "Pocket 2", "hint": "any",
        "x": 53, "y": 3, "width": 44, "height": 29 },
      { "id": "pocket3", "label": "Pocket 3", "hint": "any",
        "x": 3, "y": 36, "width": 44, "height": 29 },
      { "id": "pocket4", "label": "Pocket 4", "hint": "any",
        "x": 53, "y": 36, "width": 44, "height": 29 },
      { "id": "pocket5", "label": "Pocket 5", "hint": "any",
        "x": 3, "y": 69, "width": 44, "height": 29 },
      { "id": "pocket6", "label": "Pocket 6", "hint": "any",
        "x": 53, "y": 69, "width": 44, "height": 29 }
    ]
  }'::jsonb
),

-- 4. Full Bleed: background photo + sticker zone overlay
(
  '00000000-0000-0000-0000-000000000004',
  'Full Bleed',
  'A full-page background image with a text and sticker overlay',
  true, 4,
  '{
    "backgroundColor": "#1a1a2e",
    "backgroundPattern": "plain",
    "zones": [
      { "id": "background", "label": "Background Photo", "hint": "photo",
        "x": 0, "y": 0, "width": 100, "height": 100 },
      { "id": "text-overlay", "label": "Caption", "hint": "journaling",
        "x": 8, "y": 62, "width": 84, "height": 32 },
      { "id": "sticker-zone", "label": "Stickers", "hint": "sticker",
        "x": 60, "y": 4, "width": 36, "height": 36 }
    ]
  }'::jsonb
),

-- 5. Day in the Life: morning / afternoon / evening sections
(
  '00000000-0000-0000-0000-000000000005',
  'Day in the Life',
  'Timeline layout: morning, afternoon, and evening sections',
  true, 5,
  '{
    "backgroundColor": "#fff7ed",
    "backgroundPattern": "plain",
    "zones": [
      { "id": "morning-photo", "label": "Morning Photo", "hint": "photo",
        "x": 3, "y": 3, "width": 40, "height": 27 },
      { "id": "morning-text", "label": "Morning Notes", "hint": "journaling",
        "x": 47, "y": 3, "width": 50, "height": 27 },
      { "id": "afternoon-photo", "label": "Afternoon Photo", "hint": "photo",
        "x": 57, "y": 34, "width": 40, "height": 27 },
      { "id": "afternoon-text", "label": "Afternoon Notes", "hint": "journaling",
        "x": 3, "y": 34, "width": 50, "height": 27 },
      { "id": "evening-photo", "label": "Evening Photo", "hint": "photo",
        "x": 3, "y": 65, "width": 40, "height": 27 },
      { "id": "evening-text", "label": "Evening Notes", "hint": "journaling",
        "x": 47, "y": 65, "width": 50, "height": 27 }
    ]
  }'::jsonb
),

-- 6. Sticker Showcase: smaller photo + large decoration area
(
  '00000000-0000-0000-0000-000000000006',
  'Sticker Showcase',
  'Let your stickers shine: a large decoration canvas with a photo accent',
  true, 6,
  '{
    "backgroundColor": "#fdf2f8",
    "backgroundPattern": "dots",
    "zones": [
      { "id": "photo", "label": "Photo", "hint": "photo",
        "x": 5, "y": 5, "width": 40, "height": 30 },
      { "id": "title", "label": "Title", "hint": "journaling",
        "x": 50, "y": 5, "width": 45, "height": 14 },
      { "id": "decoration", "label": "Decorate!", "hint": "sticker",
        "x": 5, "y": 40, "width": 90, "height": 55 }
    ]
  }'::jsonb
);


-- ────────────────────────────────────────────────
-- STICKER PACKS + STICKERS
-- Using Twemoji SVG URLs (Apache 2.0) for testable assets.
-- Base URL: https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/
-- ────────────────────────────────────────────────

INSERT INTO sticker_packs (id, name, description, sort_order) VALUES
  ('10000000-0000-0000-0000-000000000001', 'Floral',       'Flowers, plants, and nature',   1),
  ('10000000-0000-0000-0000-000000000002', 'Vintage',      'Cameras, letters, and nostalgia', 2),
  ('10000000-0000-0000-0000-000000000003', 'Food & Drink', 'Tasty treats and cozy drinks',  3),
  ('10000000-0000-0000-0000-000000000004', 'Sky & Weather', 'Sun, moon, stars, and rain',   4),
  ('10000000-0000-0000-0000-000000000005', 'Cozy Life',    'Books, music, and home comforts', 5),
  ('10000000-0000-0000-0000-000000000006', 'Emotions',     'Faces and feelings',            6);

INSERT INTO stickers (pack_id, name, url, tags, sort_order) VALUES
  -- Floral
  ('10000000-0000-0000-0000-000000000001', 'Rose',          'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f339.svg', ARRAY['flower','pink'],      1),
  ('10000000-0000-0000-0000-000000000001', 'Cherry Blossom','https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f338.svg', ARRAY['flower','spring'],    2),
  ('10000000-0000-0000-0000-000000000001', 'Sunflower',     'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f33b.svg', ARRAY['flower','yellow'],    3),
  ('10000000-0000-0000-0000-000000000001', 'Tulip',         'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f337.svg', ARRAY['flower','spring'],    4),
  ('10000000-0000-0000-0000-000000000001', 'Four Leaf',     'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f340.svg', ARRAY['luck','green'],       5),
  ('10000000-0000-0000-0000-000000000001', 'Hibiscus',      'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f33a.svg', ARRAY['flower','tropical'],  6),
  ('10000000-0000-0000-0000-000000000001', 'Maple Leaf',    'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f341.svg', ARRAY['autumn','nature'],    7),
  ('10000000-0000-0000-0000-000000000001', 'Seedling',      'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f331.svg', ARRAY['plant','growth'],     8),
  -- Vintage
  ('10000000-0000-0000-0000-000000000002', 'Camera',        'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f4f7.svg', ARRAY['camera','photo'],     1),
  ('10000000-0000-0000-0000-000000000002', 'Old Key',       'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f5dd.svg', ARRAY['key','vintage'],      2),
  ('10000000-0000-0000-0000-000000000002', 'Letter',        'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f4dc.svg', ARRAY['letter','vintage'],   3),
  ('10000000-0000-0000-0000-000000000002', 'Clock',         'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/23f0.svg',  ARRAY['time','vintage'],     4),
  ('10000000-0000-0000-0000-000000000002', 'Ribbon',        'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f380.svg', ARRAY['ribbon','gift'],      5),
  ('10000000-0000-0000-0000-000000000002', 'Pushpin',       'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f4cc.svg', ARRAY['pin','scrapbook'],    6),
  -- Food & Drink
  ('10000000-0000-0000-0000-000000000003', 'Coffee',        'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/2615.svg',  ARRAY['coffee','cozy'],      1),
  ('10000000-0000-0000-0000-000000000003', 'Cake',          'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f370.svg', ARRAY['cake','sweet'],       2),
  ('10000000-0000-0000-0000-000000000003', 'Strawberry',    'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f353.svg', ARRAY['fruit','sweet'],      3),
  ('10000000-0000-0000-0000-000000000003', 'Lemon',         'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f34b.svg', ARRAY['fruit','fresh'],      4),
  ('10000000-0000-0000-0000-000000000003', 'Cupcake',       'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f9c1.svg', ARRAY['cake','sweet'],       5),
  ('10000000-0000-0000-0000-000000000003', 'Boba Tea',      'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f9cb.svg', ARRAY['drink','fun'],        6),
  -- Sky & Weather
  ('10000000-0000-0000-0000-000000000004', 'Sun',           'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/2600.svg',  ARRAY['sun','bright'],       1),
  ('10000000-0000-0000-0000-000000000004', 'Full Moon',     'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f315.svg', ARRAY['moon','night'],       2),
  ('10000000-0000-0000-0000-000000000004', 'Rainbow',       'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f308.svg', ARRAY['rainbow','color'],    3),
  ('10000000-0000-0000-0000-000000000004', 'Star',          'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/2b50.svg',  ARRAY['star','sparkle'],     4),
  ('10000000-0000-0000-0000-000000000004', 'Cloud',         'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/2601.svg',  ARRAY['cloud','dreamy'],     5),
  ('10000000-0000-0000-0000-000000000004', 'Snowflake',     'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/2744.svg',  ARRAY['snow','winter'],      6),
  ('10000000-0000-0000-0000-000000000004', 'Lightning',     'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/26a1.svg',  ARRAY['lightning','bold'],   7),
  -- Cozy Life
  ('10000000-0000-0000-0000-000000000005', 'Book',          'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f4d6.svg', ARRAY['book','reading'],     1),
  ('10000000-0000-0000-0000-000000000005', 'Music Note',    'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f3b5.svg', ARRAY['music','art'],        2),
  ('10000000-0000-0000-0000-000000000005', 'Candle',        'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f56f.svg', ARRAY['cozy','home'],        3),
  ('10000000-0000-0000-0000-000000000005', 'House',         'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f3e0.svg', ARRAY['home','safe'],        4),
  ('10000000-0000-0000-0000-000000000005', 'Heart',         'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/2764.svg',  ARRAY['love','heart'],       5),
  ('10000000-0000-0000-0000-000000000005', 'Sparkles',      'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/2728.svg',  ARRAY['sparkle','magic'],    6),
  -- Emotions
  ('10000000-0000-0000-0000-000000000006', 'Happy',         'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f600.svg', ARRAY['happy','emotion'],    1),
  ('10000000-0000-0000-0000-000000000006', 'Crying Laugh',  'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f602.svg', ARRAY['funny','emotion'],    2),
  ('10000000-0000-0000-0000-000000000006', 'Starry Eyes',   'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f929.svg', ARRAY['amazed','emotion'],   3),
  ('10000000-0000-0000-0000-000000000006', 'Pleading',      'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f97a.svg', ARRAY['cute','emotion'],     4),
  ('10000000-0000-0000-0000-000000000006', 'Hugging',       'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f917.svg', ARRAY['hug','warm'],         5),
  ('10000000-0000-0000-0000-000000000006', 'Thinking',      'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/1f914.svg', ARRAY['think','reflect'],    6);
