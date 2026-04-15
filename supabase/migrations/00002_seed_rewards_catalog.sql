-- Seed rewards catalog: 5 palettes, 3 soundscapes, 4 glows

insert into public.rewards_catalog (type, name, description, cost, asset_payload, rarity, sort_order) values
-- Palettes
('palette', 'Midnight Aurora', 'Cool emerald tones for late-night focus',
  50, '{"background":"#0B0D1A","card":"#131629","text":"#E8ECF4","muted":"#7B83A6","accent":"#6EE7B7","accentMuted":"#34D399"}',
  'common', 1),
('palette', 'Ember Glow', 'Warm amber light like a campfire',
  75, '{"background":"#0F0A07","card":"#1A1209","text":"#FEF3C7","muted":"#B8975A","accent":"#F59E0B","accentMuted":"#D97706"}',
  'common', 2),
('palette', 'Deep Ocean', 'Calm blue depths for steady flow',
  75, '{"background":"#040D12","card":"#071A24","text":"#E0F2FE","muted":"#7AA2B8","accent":"#38BDF8","accentMuted":"#0EA5E9"}',
  'common', 3),
('palette', 'Rose Quartz', 'Soft pink hues, gentle and grounding',
  100, '{"background":"#0F0A0C","card":"#1A1215","text":"#FDE8F0","muted":"#B87A8F","accent":"#F472B6","accentMuted":"#EC4899"}',
  'rare', 4),
('palette', 'Forest Moss', 'Natural greens for a grounded mind',
  100, '{"background":"#070D07","card":"#0F1A0F","text":"#ECFCE5","muted":"#7AB87A","accent":"#4ADE80","accentMuted":"#22C55E"}',
  'rare', 5),

-- Soundscapes
('soundscape', 'Rain on Leaves', 'Gentle rain falling on a canopy',
  60, '{"audioUrl":"soundscapes/rain-on-leaves.mp3","durationSeconds":3600,"loopable":true}',
  'common', 10),
('soundscape', 'Crackling Hearth', 'A warm fireplace on a quiet evening',
  80, '{"audioUrl":"soundscapes/crackling-hearth.mp3","durationSeconds":3600,"loopable":true}',
  'common', 11),
('soundscape', 'Ocean Drift', 'Waves lapping at a midnight shore',
  120, '{"audioUrl":"soundscapes/ocean-drift.mp3","durationSeconds":3600,"loopable":true}',
  'rare', 12),

-- Glows
('glow', 'Firefly', 'Soft flickering points of light',
  40, '{"particleType":"firefly","intensity":0.6,"color":"#FDE68A","skiaShaderKey":"firefly_v1"}',
  'common', 20),
('glow', 'Stardust', 'Tiny sparkling particles orbiting the Aura',
  80, '{"particleType":"stardust","intensity":0.7,"color":"#C4B5FD","skiaShaderKey":"stardust_v1"}',
  'common', 21),
('glow', 'Northern Lights', 'Flowing ribbons of color',
  150, '{"particleType":"aurora","intensity":0.9,"color":"#6EE7B7","skiaShaderKey":"aurora_v1"}',
  'rare', 22),
('glow', 'Solar Wind', 'Blazing radiant tendrils of energy',
  250, '{"particleType":"solar","intensity":1.0,"color":"#FB923C","skiaShaderKey":"solar_v1"}',
  'legendary', 23);
