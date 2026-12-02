-- ============================================================================
-- 0003_retention.sql — Agrégation + purge via pg_cron.
-- PRÉREQUIS : extension pg_cron activée dans le dashboard Supabase
--             (Database → Extensions → pg_cron). Si absente, ce fichier
--             s'arrête avec un message explicite.
-- Ordre : après 0001_init.sql et 0002_rls.sql.
-- ============================================================================

do $$
begin
  if not exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'cron' and p.proname = 'schedule'
  ) then
    raise exception 'pg_cron non activée. Active Database → Extensions → pg_cron dans le dashboard Supabase, puis réapplique ce fichier.';
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- Fonction d'agrégation quotidienne dans daily_stats (idempotente)
-- ----------------------------------------------------------------------------
create or replace function public.aggregate_daily_stats(p_day date default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day date := coalesce(p_day, (now() - interval '1 day')::date);
begin
  insert into public.daily_stats (day, data)
  select
    v_day,
    jsonb_build_object(
      'events',           count(*),
      'sessions',         count(distinct session_id),
      'pageviews',        count(*) filter (where type = 'pageview'),
      'cv_downloads',     count(*) filter (where type = 'cv_download'),
      'contact_submits',  count(*) filter (where type = 'contact_submit'),
      'project_opens',    count(*) filter (where type = 'project_open'),
      'github_clicks',    count(*) filter (where type = 'github_click')
    )
  from public.events
  where created_at >= v_day and created_at < v_day + 1
  on conflict (day) do update set data = excluded.data;
end;
$$;

-- ----------------------------------------------------------------------------
-- Fonction de purge (événements 12 mois, security_events 90 j, audit 24 mois)
-- ----------------------------------------------------------------------------
create or replace function public.purge_expired_rows()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Agrège le mois en cours avant toute purge de events (ceinture + bretelles)
  perform public.aggregate_daily_stats();

  delete from public.events          where created_at < now() - interval '12 months';
  delete from public.visitor_sessions where started_at < now() - interval '12 months';
  delete from public.security_events  where created_at < now() - interval '90 days';
  delete from public.audit_log        where created_at < now() - interval '24 months';
  delete from public.rate_limits      where window_start < now() - interval '1 day';
end;
$$;

-- ----------------------------------------------------------------------------
-- Planification (jobs nommés, ré-entrants : on désactive puis on recrée)
-- ----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from cron.job where jobname = 'portfolio-aggregate-daily') then
    perform cron.unschedule('portfolio-aggregate-daily');
  end if;
  if exists (select 1 from cron.job where jobname = 'portfolio-purge-weekly') then
    perform cron.unschedule('portfolio-purge-weekly');
  end if;
end $$;

select cron.schedule(
  'portfolio-aggregate-daily',
  '20 2 * * *',   -- tous les jours à 02:20 UTC : agrège la veille
  $$select public.aggregate_daily_stats()$$
);

select cron.schedule(
  'portfolio-purge-weekly',
  '40 2 * * 0',   -- dimanche 02:40 UTC : purge des rétentions
  $$select public.purge_expired_rows()$$
);

-- Personne d'autre que service_role et le rôle propriétaire (utilisé par
-- pg_cron) ne peut exécuter ces fonctions — pas PUBLIC, pas anon, pas
-- authenticated. pg_cron planifie via le propriétaire : non affecté.
revoke execute on function public.aggregate_daily_stats(date) from public, anon, authenticated;
revoke execute on function public.purge_expired_rows() from public, anon, authenticated;
grant execute on function public.aggregate_daily_stats(date) to service_role;
grant execute on function public.purge_expired_rows() to service_role;

-- ----------------------------------------------------------------------------
-- Vérification manuelle après application :
--   select jobname, schedule, active from cron.job;
--   select public.aggregate_daily_stats((now() - interval '1 day')::date);
--   select * from public.daily_stats order by day desc limit 5;
-- ============================================================================
