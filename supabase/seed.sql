-- ============================================================
-- ArtByShreya - Initial Artwork & Feedback Seed Data
-- ============================================================
-- Preserves all 12 existing paintings from INITIAL_ARTWORKS.
-- Uses ON CONFLICT DO NOTHING so re-running NEVER overwrites edits.
-- Run this AFTER supabase/schema.sql.
-- ============================================================

insert into public.artworks (
  id, title, category, medium, dimensions, image_url, image_path,
  original_price, print_prices, description, availability, available,
  featured, likes, palette
) values
  (
    1,
    'Srimant Dagdusheth Halwai Ganpati',
    'Oil/Canvas',
    'Handcrafted devotional oil glazes with genuine gold leaf detailing, hand-signed by Shreya Kadam',
    '18×24 in (45×60 cm)',
    'images/Dagdusheth.jpeg',
    null,
    14999,
    '{"A3": 1499, "A2": 2299, "A1": 3199}'::jsonb,
    'An evocative devotional masterwork of Pune''s revered Shreemant Dagdusheth Halwai Ganpati. Intricate gold leaf filigree accents mirror the glow of evening brass temple aartis, radiating spiritual serenity and prosperity.',
    'available',
    true,
    true,
    124,
    '["#D4AF37", "#8B0000", "#1C1C1E"]'::jsonb
  ),
  (
    2,
    'Lord Krishna: The Celestial Flutist',
    'Oil/Canvas',
    'Layered Oil Glazes & Gold Leaf on Belgian Linen',
    '20×28 in (50×70 cm)',
    'images/krishna.jpeg',
    null,
    18500,
    '{"A3": 1799, "A2": 2699, "A1": 3699}'::jsonb,
    'A transcendent portrayal of Shyamasundara in deep meditative bliss. Translucent oil glazes weave misty indigo moonlight with intricate golden jewellery and the iridescent eye of the peacock feather.',
    'available',
    true,
    true,
    218,
    '["#1E3A8A", "#D97706", "#4C1D95"]'::jsonb
  ),
  (
    3,
    'Lord Vitthal: The Eternal Pillar of Bhakti',
    'Oil/Canvas',
    'Oil & Impasto Knife Technique on Canvas Board',
    '16×22 in (40×55 cm)',
    'images/vitthal.jpeg',
    null,
    12499,
    '{"A3": 1299, "A2": 1999, "A1": 2899}'::jsonb,
    'The timeless silhouette of Vithoba of Pandharpur with hands resting gracefully on the waist upon the holy brick. Built with sculpted palette knife strokes, evoking centuries of devotion and peace.',
    'available',
    true,
    true,
    189,
    '["#18181B", "#CA8A04", "#7F1D1D"]'::jsonb
  ),
  (
    4,
    'Srushti: Symphony of Youth & Expression',
    'Acrylic/Canvas',
    'Textured Acrylic & Fine Charcoal on Primed Board',
    '14×18 in (35×45 cm)',
    'images/srushti.jpeg',
    null,
    8999,
    '{"A3": 999, "A2": 1599, "A1": 2199}'::jsonb,
    'A sensitive contemporary portrait study exploring soft ambient lighting, expressive gaze, and delicate color blocking. Blends soft skin tones with textured painterly marks.',
    'available',
    true,
    false,
    92,
    '["#E2E8F0", "#9333EA", "#475569"]'::jsonb
  ),
  (
    5,
    'Ash: The Contemplative Soul',
    'Sketch',
    'Graphite, Ink Wash & Sepia Gouache on Hand-Torn Rag',
    '12×16 in (30×40 cm)',
    'images/ash.jpeg',
    null,
    6499,
    '{"A3": 899, "A2": 1399, "A1": 1899}'::jsonb,
    'An intimate monochrome study capturing human depth and introspection through bold charcoal gradients and delicate tonal transitions on textured French cotton paper.',
    'available',
    true,
    false,
    85,
    '["#0F172A", "#64748B", "#F8FAFC"]'::jsonb
  ),
  (
    6,
    'Keepsake: Handcrafted Blossom & Easel',
    'Gifts',
    'Miniature Acrylic on Canvas with Natural Pine Easel',
    '6×6 in (15×15 cm)',
    'images/gift.jpeg',
    null,
    2499,
    '{"A3": 699, "A2": 999, "A1": 1399}'::jsonb,
    'A charming handcrafted miniature artwork paired with an artisan pine easel. Designed as an intimate desktop heirloom, housewarming gift, or art corner centerpiece.',
    'available',
    true,
    false,
    146,
    '["#F472B6", "#10B981", "#FEF08A"]'::jsonb
  ),
  (
    7,
    'Nocturne in Amethyst & Gold',
    'Oil/Canvas',
    'Classical Dutch Oil Technique with Damar Varnish & 24K Leaf',
    '24×32 in (60×80 cm)',
    'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=1200&auto=format&fit=crop',
    null,
    22000,
    '{"A3": 1899, "A2": 2799, "A1": 3899}'::jsonb,
    'Deep cosmic textures marrying mineral purple pigments with delicate gold leaf veins. Exploring celestial geometries and classical oil transparency.',
    'available',
    true,
    true,
    172,
    '["#581C87", "#D97706", "#172554"]'::jsonb
  ),
  (
    8,
    'Monsoon at Twilight: River Ghats',
    'Water Colours',
    'French Ultramarine & Raw Umber on 300gsm Arches Paper',
    '14×20 in (35×50 cm)',
    'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?q=80&w=1200&auto=format&fit=crop',
    null,
    9800,
    '{"A3": 1199, "A2": 1799, "A1": 2499}'::jsonb,
    'A poetic impression of raindrops dancing across river reflections. Wet-on-wet watercolor washes capturing ephemeral misty light.',
    'available',
    true,
    false,
    111,
    '["#1E293B", "#38BDF8", "#F1F5F9"]'::jsonb
  ),
  (
    9,
    'Crimson Metamorphosis',
    'Oil/Canvas',
    'Thick Impasto Oil on Stretched Belgian Linen',
    '20×24 in (50×60 cm)',
    'https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=1200&auto=format&fit=crop',
    null,
    16500,
    '{"A3": 1599, "A2": 2399, "A1": 3299}'::jsonb,
    'Sculpted palette-knife oil strokes forming an energetic tide of crimson, vermilion, and obsidian. Raw emotional vibrancy.',
    'prints_only',
    true,
    false,
    205,
    '["#991B1B", "#F97316", "#0F172A"]'::jsonb
  ),
  (
    10,
    'Whispering Flora: Botanical Reverie',
    'Acrylic/Canvas',
    'Fluid Acrylic & Metallic Bronze on Gallery Board',
    '16×20 in (40×50 cm)',
    'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?q=80&w=1200&auto=format&fit=crop',
    null,
    11200,
    '{"A3": 1099, "A2": 1699, "A1": 2399}'::jsonb,
    'Lush botanical silhouettes emerging from dark ambient gradients. Delicate metallic bronze veins that catch changing room light.',
    'available',
    true,
    false,
    98,
    '["#064E3B", "#A7F3D0", "#D97706"]'::jsonb
  ),
  (
    11,
    'Ethereal Solitude: Mountain Silhouette',
    'Sketch',
    'Fine Point Ink & Indigo Wash on Khadi Rag Paper',
    '12×18 in (30×45 cm)',
    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=1200&auto=format&fit=crop',
    null,
    7200,
    '{"A3": 899, "A2": 1399, "A1": 1999}'::jsonb,
    'Minimalist ink hatching with graduated indigo mountain peaks under a starlit canopy. A serene meditation on silence and space.',
    'available',
    true,
    false,
    120,
    '["#0F172A", "#64748B", "#F8FAFC"]'::jsonb
  ),
  (
    12,
    'Golden Horizon: The Dawning Code',
    'Acrylic/Canvas',
    'Mixed Media, Acrylic Mediums & Gold Mica Flakes',
    '24×24 in (60×60 cm)',
    'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?q=80&w=1200&auto=format&fit=crop',
    null,
    15000,
    '{"A3": 1399, "A2": 2199, "A1": 2999}'::jsonb,
    'An evocative bridge between algorithmic structure and organic abstraction. Layered golden grids blending into textured impasto waves.',
    'available',
    true,
    true,
    164,
    '["#B45309", "#FDE68A", "#1E1B4B"]'::jsonb
  )
on conflict (id) do nothing;

-- Advance identity sequence so new artworks get unique IDs after the seeded ones.
select setval(
  pg_get_serial_sequence('public.artworks', 'id'),
  coalesce((select max(id) from public.artworks), 1),
  true
);

-- Seed initial collector feedback entries (safe to re-run).
insert into public.feedback (id, name, city, artwork_tag, rating, message, verified, created_at) values
  (
    'fb-1',
    'Dr. Ananya Deshmukh',
    'Pune, Maharashtra',
    'Srimant Dagdusheth Ganpati (Original Canvas)',
    5,
    'The spiritual presence and gold leaf filigree on the Dagdusheth masterwork are breathtaking in person. Shreya''s packaging was museum-grade, and the personal note & signed COA made the acquisition truly memorable.',
    true,
    '2026-11-12T10:00:00Z'
  ),
  (
    'fb-2',
    'Vikramaditya Rao',
    'Bandra, Mumbai',
    'Lord Krishna: Celestial Flutist (A2 Fine Art Print)',
    5,
    'The depth of indigo glazes and tactile texture on the archival giclée print exceed expectations. It arrived safely in custom crate packaging. Coordinating directly with Shreya on WhatsApp made the entire experience seamless.',
    true,
    '2026-11-18T10:00:00Z'
  ),
  (
    'fb-3',
    'Radhika Sen',
    'Indiranagar, Bengaluru',
    'Lord Vitthal: Eternal Pillar (Original Oil on Canvas)',
    5,
    'The palette knife impasto texture and devotional aura of Lord Vitthal are extraordinary. Shreya kept me updated throughout insured transit. Highly recommend her bespoke commission work to every serious art collector.',
    true,
    '2026-11-24T10:00:00Z'
  )
on conflict (id) do nothing;
