-- ==========================================================
-- Japan theme-park wait history (USJ, Tokyo Disneyland, Tokyo DisneySea), added 2026-12-15.
-- Run once in Supabase → SQL Editor. No new schedule is needed: the existing 10-minute
-- 'collect-crowd' job calls /api/collect, which now also saves one row per park.
-- Only while a park is open (no rows at night): about 200 rows a day, roughly 35 MB kept at any time.
-- Readings older than 180 days are deleted.
-- ==========================================================

create table if not exists public.japan_park_readings (
  park        text        not null,             -- usj | tokyo-disneyland | tokyo-disneysea
  observed_at timestamptz not null,             -- latest ride update from Queue-Times (UTC)
  open_rides  int         not null,
  avg_wait    int,                              -- minutes; null when no open ride posts a wait
  max_wait    int,
  rides       jsonb       not null,             -- { "ride name": 35, ... } open rides that post a wait
  primary key (park, observed_at)
);

-- Only the site's server key writes here; nobody reads it from the browser.
alter table public.japan_park_readings enable row level security;

-- Keep 180 days (enough to learn quieter weekdays; extend later if storage allows).
select cron.schedule(
  'trim-japan-parks',
  '20 15 * * *',
  $$ delete from public.japan_park_readings where observed_at < now() - interval '180 days'; $$
);

-- Check it is filling up (a few minutes after running this):
--   select park, count(*), max(observed_at) from public.japan_park_readings group by park;
