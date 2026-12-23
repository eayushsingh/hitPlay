-- ==============================================================================
-- HITRIDE Development Seed Data
-- ==============================================================================

INSERT INTO public.categories (slug, name, description, accent_color, sort_order) VALUES
  ('bollywood', 'Bollywood', 'Hindi film hits, evergreen classics, and latest chartbusters', '#EC4899', 1),
  ('punjabi', 'Punjabi', 'High-energy Punjabi beats, bhangra, and highway anthems', '#F59E0B', 2),
  ('english', 'English', 'Global pop, indie, and chart-topping international tracks', '#3B82F6', 3),
  ('hip-hop', 'Hip-Hop', 'Desi hip-hop, rap bangers, and underground flows', '#8B5CF6', 4),
  ('romantic', 'Romantic', 'Soulful melodies, acoustic love songs, and late-night vibes', '#F43F5E', 5),
  ('workout', 'Workout', 'High-BPM gym motivation, running, and training fuel', '#10B981', 6),
  ('devotional', 'Devotional', 'Morning bhajans, peaceful chants, and spiritual calm', '#F97316', 7),
  ('electronic', 'Electronic', 'EDM, house, synthwave, and festival energy', '#06B6D4', 8),
  ('classical', 'Classical', 'Indian classical, instrumental, and timeless ragas', '#A855F7', 9),
  ('road-trip', 'Road Trip', 'Long highway drives, hill station cruises, and sunset rides', '#6366F1', 10),
  ('chill', 'Chill', 'Lo-fi beats, coffeehouse acoustics, and focus sessions', '#14B8A6', 11),
  ('trending', 'Trending', 'Most-saved and recently shared community favorites', '#8B5CF6', 12)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.admin_settings (key, value) VALUES
  ('pricing', '{"plusMonthlyInr":79,"plusYearlyInr":699,"proMonthlyInr":149,"proYearlyInr":1299,"freePlaylistLimit":50}'::jsonb),
  ('referrals', '{"enabled":true,"rewardDays":14,"maxRewardsPerUser":10}'::jsonb),
  ('ads', '{"sponsorshipsEnabled":false,"disclosureText":"Sponsored Collection"}'::jsonb)
ON CONFLICT (key) DO NOTHING;
