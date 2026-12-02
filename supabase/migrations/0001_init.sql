-- ============================================================================
-- 0001_init.sql — Schéma initial Supabase (à appliquer tel quel dans le SQL
-- Editor). Ordre : ce fichier AVANT 0002_rls.sql (étape 2) et AVANT
-- 0003_retention.sql (après activation de pg_cron).
--
-- Décisions de conception :
--  * Slug PERSISTÉ à la création (jamais recalculé) — unicité garantie en base.
--  * `position` entier remplace l'ancien `number` (tri déterministe).
--  * RLS activée ici, volontairement SANS AUCUNE POLITIQUE : accès refusé par
--    défaut pour anon/authenticated jusqu'à l'application de 0002_rls.sql.
--    Les écritures du backoffice passeront par des Vercel Functions avec
--    service_role (bypass RLS) ou par l'admin connecté en aal2 (MFA).
--  * `is_admin()` exige : être dans admin_users ET JWT aal2 (MFA TOTP vérifié).
--  * audit_trigger() : SECURITY DEFINER + acteur nullable — fonctionne pour les
--    écritures service_role (auth.uid() = null) sans planter.
--  * rate_limit_hit() (section 11) : rate-limiting atomique, SECURITY DEFINER,
--    EXECUTE réservé à service_role.
--  * Privilèges API explicites (section 12) : anon = SELECT catalogue
--    uniquement ; authenticated = lecture seule des internes + CRUD catalogue,
--    toujours soumis aux politiques RLS (0002).
-- ============================================================================

-- gen_random_uuid() est natif (PG13+) ; aucune fonction pgcrypto n'est
-- utilisée par ce schéma — rien à installer, rien à activer.

-- ----------------------------------------------------------------------------
-- 1. admin_users + is_admin()
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid())
     and coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
$$;

-- ----------------------------------------------------------------------------
-- 2. Catalogue : projects, services, site_settings
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique
              constraint projects_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  position    int  not null default 0 constraint projects_position_nonneg check (position >= 0),
  title       text not null constraint projects_title_len check (char_length(title) between 1 and 120),
  type        text not null default '' constraint projects_type_len check (char_length(type) <= 80),
  summary     text constraint projects_summary_len check (summary is null or char_length(summary) <= 300),
  description text not null default '' constraint projects_description_len check (char_length(description) <= 20000),
  tags        text[] not null default '{}' constraint projects_tags_len check (cardinality(tags) <= 20),
  focus       text not null default '' constraint projects_focus_len check (char_length(focus) <= 120),
  period      text constraint projects_period_len check (period is null or char_length(period) <= 40),
  badge       text constraint projects_badge_len check (badge is null or char_length(badge) <= 60),
  repo_url    text constraint projects_repo_url check (repo_url is null or (char_length(repo_url) <= 500 and repo_url ~* '^https://')),
  demo_url    text constraint projects_demo_url check (demo_url is null or (char_length(demo_url) <= 500 and demo_url ~* '^https://')),
  image_url   text constraint projects_image_url check (image_url is null or (char_length(image_url) <= 500 and image_url ~* '^(https://|/)')),
  motif       text constraint projects_motif_format check (motif is null or motif ~ '^[a-z0-9-]{1,40}$'),
  featured    boolean not null default false,
  status      text not null default 'draft' constraint projects_status check (status in ('draft','published')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.services (
  id               uuid primary key default gen_random_uuid(),
  position         int  not null default 0 constraint services_position_nonneg check (position >= 0),
  title            text not null constraint services_title_len check (char_length(title) between 1 and 120),
  subtitle         text constraint services_subtitle_len check (subtitle is null or char_length(subtitle) <= 160),
  description      text not null default '' constraint services_description_len check (char_length(description) <= 5000),
  long_description text constraint services_long_description_len check (long_description is null or char_length(long_description) <= 20000),
  tags             text[] not null default '{}' constraint services_tags_len check (cardinality(tags) <= 30),
  details          text[] not null default '{}' constraint services_details_len check (cardinality(details) <= 40),
  deliverables     text[] not null default '{}' constraint services_deliverables_len check (cardinality(deliverables) <= 40),
  technologies     jsonb not null default '[]'::jsonb constraint services_technologies_array check (jsonb_typeof(technologies) = 'array'),
  status           text not null default 'published' constraint services_status check (status in ('draft','published')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table if not exists public.site_settings (
  key        text primary key constraint site_settings_key_format check (key ~ '^[a-z0-9_.-]{1,64}$'),
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. Contact & analytics visiteurs
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null constraint contact_name_len check (char_length(name) between 2 and 80),
  email      text not null constraint contact_email_format check (char_length(email) <= 120 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message    text not null constraint contact_message_len check (char_length(message) between 10 and 4000),
  ip_hash    text constraint contact_ip_hash_len check (ip_hash is null or char_length(ip_hash) = 64),
  status     text not null default 'new' constraint contact_status check (status in ('new','read','archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.visitor_sessions (
  id            uuid primary key default gen_random_uuid(),
  visitor_hash  text not null constraint sessions_hash_len check (char_length(visitor_hash) = 64),
  country       text constraint sessions_country_len check (country is null or char_length(country) <= 80),
  city          text constraint sessions_city_len check (city is null or char_length(city) <= 80),
  device        text constraint sessions_device_len check (device is null or char_length(device) <= 40),
  browser       text constraint sessions_browser_len check (browser is null or char_length(browser) <= 80),
  os            text constraint sessions_os_len check (os is null or char_length(os) <= 80),
  language      text constraint sessions_language_len check (language is null or char_length(language) <= 40),
  referrer      text constraint sessions_referrer_len check (referrer is null or char_length(referrer) <= 500),
  utm           jsonb not null default '{}'::jsonb,
  is_bot        boolean not null default false,
  consent       boolean not null default false,
  started_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now()
);

create table if not exists public.events (
  id          bigint generated always as identity primary key,
  session_id  uuid references public.visitor_sessions(id) on delete cascade,
  type        text not null constraint events_type_len check (char_length(type) between 1 and 60),
  path        text constraint events_path_len check (path is null or char_length(path) <= 500),
  meta        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. Sécurité : security_events, blocked_ips, rate_limits
-- ----------------------------------------------------------------------------
create table if not exists public.security_events (
  id          bigint generated always as identity primary key,
  type        text not null constraint se_type_len check (char_length(type) between 1 and 80),
  severity    text not null constraint se_severity check (severity in ('low','medium','high','critical')),
  ip          text constraint se_ip_len check (ip is null or char_length(ip) <= 45),
  ip_hash     text constraint se_ip_hash_len check (ip_hash is null or char_length(ip_hash) = 64),
  country     text constraint se_country_len check (country is null or char_length(country) <= 80),
  user_agent  text constraint se_ua_len check (user_agent is null or char_length(user_agent) <= 400),
  path        text constraint se_path_len check (path is null or char_length(path) <= 500),
  details     jsonb not null default '{}'::jsonb,
  alerted     boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists public.blocked_ips (
  ip          text primary key constraint blocked_ip_len check (char_length(ip) between 3 and 45),
  reason      text constraint blocked_reason_len check (reason is null or char_length(reason) <= 200),
  blocked_by  uuid references auth.users(id) on delete set null,
  expires_at  timestamptz,
  created_at  timestamptz not null default now()
);

create table if not exists public.rate_limits (
  key          text not null constraint rl_key_len check (char_length(key) between 1 and 120),
  window_start timestamptz not null,
  count        int not null default 1 constraint rl_count_nonneg check (count >= 0),
  primary key (key, window_start)
);

-- ----------------------------------------------------------------------------
-- 5. Agrégats et journal d'audit
-- ----------------------------------------------------------------------------
create table if not exists public.daily_stats (
  day   date primary key,
  data  jsonb not null
);

create table if not exists public.audit_log (
  id          bigint generated always as identity primary key,
  actor       uuid,               -- null pour les écritures service_role automatiques
  action      text not null constraint audit_action_len check (char_length(action) between 1 and 80),
  table_name  text constraint audit_table_len check (table_name is null or char_length(table_name) <= 60),
  row_id      text constraint audit_row_id_len check (row_id is null or char_length(row_id) <= 80),
  old_data    jsonb,
  new_data    jsonb,
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. Index
-- ----------------------------------------------------------------------------
create index if not exists events_created_at_idx        on public.events (created_at desc);
create index if not exists events_type_created_at_idx   on public.events (type, created_at desc);
create index if not exists events_session_id_idx        on public.events (session_id, created_at desc);
create index if not exists sessions_started_at_idx      on public.visitor_sessions (started_at desc);
create index if not exists sessions_visitor_hash_idx    on public.visitor_sessions (visitor_hash);
create index if not exists contact_status_created_idx   on public.contact_messages (status, created_at desc);
create index if not exists projects_status_position_idx on public.projects (status, position);
create index if not exists services_status_position_idx on public.services (status, position);
create index if not exists se_created_at_idx            on public.security_events (created_at desc);
create index if not exists se_severity_created_idx      on public.security_events (severity, created_at desc);
create index if not exists se_alerted_created_idx       on public.security_events (alerted, created_at desc);
create index if not exists audit_created_at_idx         on public.audit_log (created_at desc);
create index if not exists blocked_expires_idx          on public.blocked_ips (expires_at) where expires_at is not null;
create index if not exists rate_limits_window_idx       on public.rate_limits (window_start);

-- ----------------------------------------------------------------------------
-- 7. Triggers updated_at (projects, services, site_settings)
-- ----------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_touch_updated_at on public.projects;
create trigger projects_touch_updated_at before update on public.projects
  for each row execute function public.touch_updated_at();

drop trigger if exists services_touch_updated_at on public.services;
create trigger services_touch_updated_at before update on public.services
  for each row execute function public.touch_updated_at();

drop trigger if exists site_settings_touch_updated_at on public.site_settings;
create trigger site_settings_touch_updated_at before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ----------------------------------------------------------------------------
-- 8. Fonction audit_trigger() générique (id uuid OU key text OU ip text)
-- ----------------------------------------------------------------------------
create or replace function public.audit_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row_id text;
begin
  v_row_id := case
    when TG_OP = 'DELETE' then coalesce(
      (to_jsonb(OLD) ->> 'id'), (to_jsonb(OLD) ->> 'key'), (to_jsonb(OLD) ->> 'ip'))
    else                      coalesce(
      (to_jsonb(NEW) ->> 'id'), (to_jsonb(NEW) ->> 'key'), (to_jsonb(NEW) ->> 'ip'))
  end;

  insert into public.audit_log (actor, action, table_name, row_id, old_data, new_data)
  values (
    auth.uid(),  -- NULL pour service_role : accepté, jamais un blocage
    TG_OP,
    TG_TABLE_NAME,
    v_row_id,
    case when TG_OP in ('UPDATE','DELETE') then to_jsonb(OLD) else null end,
    case when TG_OP in ('INSERT','UPDATE') then to_jsonb(NEW) else null end
  );

  return case when TG_OP = 'DELETE' then OLD else NEW end;
end;
$$;

drop trigger if exists projects_audit on public.projects;
create trigger projects_audit after insert or update or delete on public.projects
  for each row execute function public.audit_trigger();

drop trigger if exists services_audit on public.services;
create trigger services_audit after insert or update or delete on public.services
  for each row execute function public.audit_trigger();

drop trigger if exists site_settings_audit on public.site_settings;
create trigger site_settings_audit after insert or update or delete on public.site_settings
  for each row execute function public.audit_trigger();

drop trigger if exists blocked_ips_audit on public.blocked_ips;
create trigger blocked_ips_audit after insert or update or delete on public.blocked_ips
  for each row execute function public.audit_trigger();

-- ----------------------------------------------------------------------------
-- 9. Vues agrégées (security_invoker : elles respectent les RLS de la table
--    sous-jacente — cruciales pour ne pas fuiter via les vues)
-- ----------------------------------------------------------------------------
create or replace view public.v_daily_stats
with (security_invoker = true) as
select
  date_trunc('day', created_at)::date as day,
  count(*)                            as events,
  count(distinct session_id)          as sessions,
  count(*) filter (where type = 'pageview')        as pageviews,
  count(*) filter (where type = 'cv_download')     as cv_downloads,
  count(*) filter (where type = 'contact_submit')  as contact_submits
from public.events
group by 1;

create or replace view public.v_top_pages
with (security_invoker = true) as
select
  path,
  count(*)                            as views,
  count(distinct session_id)          as unique_sessions,
  max(created_at)                     as last_seen_at
from public.events
where type = 'pageview' and path is not null
group by path
order by views desc
limit 50;

create or replace view public.v_top_countries
with (security_invoker = true) as
select
  coalesce(nullif(country, ''), 'inconnu') as country,
  count(*)                        as sessions,
  count(*) filter (where is_bot)  as bot_sessions
from public.visitor_sessions
group by 1
order by sessions desc
limit 50;

create or replace view public.v_conversions
with (security_invoker = true) as
select
  date_trunc('day', created_at)::date as day,
  count(*) filter (where type = 'cv_download')     as cv_downloads,
  count(*) filter (where type = 'contact_submit')  as contact_submits,
  count(*) filter (where type = 'project_open')    as project_opens,
  count(*) filter (where type = 'github_click')    as github_clicks
from public.events
group by 1
order by 1 desc;

-- ----------------------------------------------------------------------------
-- 10. RLS activée SANS POLITIQUE — accès refusé par défaut (0002_rls.sql
--     ajoute les politiques). Tant que 0002 n'est pas appliqué : anon et
--     authenticated ne lisent et n'écrivent RIEN via le client.
-- ----------------------------------------------------------------------------
alter table public.admin_users       enable row level security;
alter table public.projects          enable row level security;
alter table public.services          enable row level security;
alter table public.site_settings     enable row level security;
alter table public.contact_messages  enable row level security;
alter table public.visitor_sessions  enable row level security;
alter table public.events            enable row level security;
alter table public.security_events   enable row level security;
alter table public.blocked_ips       enable row level security;
alter table public.rate_limits       enable row level security;
alter table public.daily_stats       enable row level security;
alter table public.audit_log         enable row level security;

-- ----------------------------------------------------------------------------
-- 11. rate_limit_hit() — rate-limiting ATOMIQUE (appelé par les Vercel
--     Functions via RPC service_role).
--     Sémantique : true = appel accepté (fenêtre courante <= p_max),
--                  false = fenêtre saturée, à rejeter côté Function.
--     Atomique : insert ... on conflict ... do update — pas de race condition.
--     EXECUTE révoqué pour PUBLIC/anon/authenticated, accordé à service_role.
-- ----------------------------------------------------------------------------
create or replace function public.rate_limit_hit(p_key text, p_window timestamptz, p_max int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count int;
begin
  insert into public.rate_limits as rl (key, window_start, count)
  values (p_key, p_window, 1)
  on conflict (key, window_start) do update
    set count = rl.count + 1
  returning rl.count into v_count;
  return v_count <= p_max;
end;
$$;

revoke execute on function public.rate_limit_hit(text, timestamptz, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, timestamptz, integer) to service_role;

-- ----------------------------------------------------------------------------
-- 12. Privilèges API explicites.
--     Supabase accorde ALL sur les objets du schéma public aux rôles
--     anon/authenticated/service_role par défaut du projet. RLS (0002) est la
--     barrière PRINCIPALE (décide des lignes) ; ces GRANT/REVOKE sont la
--     ceinture + bretelles (décident des tables) :
--       anon          → SELECT sur projects, services, site_settings UNIQUEMENT
--       authenticated → SELECT des 5 tables internes (lecture seule)
--                     + CRUD projects, services, site_settings, blocked_ips
--                     + SELECT/UPDATE/DELETE contact_messages
--                       (toute écriture reste bloquée par les policies
--                       is_admin() aal2 de 0002 tant qu'on n'est pas admin)
--       service_role  → ALL (Vercel Functions uniquement, jamais côté front)
--       rate_limits   → aucun rôle API (RPC rate_limit_hit en service_role)
--       admin_users   → aucun rôle API (géré en SQL, is_admin() est DEFINER)
-- ----------------------------------------------------------------------------
revoke all on public.rate_limits      from anon, authenticated;
revoke all on public.audit_log        from anon, authenticated;
revoke all on public.security_events  from anon, authenticated;
revoke all on public.visitor_sessions from anon, authenticated;
revoke all on public.events           from anon, authenticated;
revoke all on public.admin_users      from anon, authenticated;
revoke all on public.daily_stats      from anon, authenticated;

grant select on public.audit_log        to authenticated;
grant select on public.security_events  to authenticated;
grant select on public.visitor_sessions to authenticated;
grant select on public.events           to authenticated;
grant select on public.daily_stats      to authenticated;

revoke all on public.projects         from anon, authenticated;
revoke all on public.services         from anon, authenticated;
revoke all on public.site_settings    from anon, authenticated;
revoke all on public.contact_messages from anon, authenticated;
revoke all on public.blocked_ips      from anon, authenticated;

grant select on public.projects       to anon;
grant select on public.services       to anon;
grant select on public.site_settings  to anon;

grant select, insert, update, delete on public.projects         to authenticated;
grant select, insert, update, delete on public.services         to authenticated;
grant select, insert, update, delete on public.site_settings    to authenticated;
grant select, update, delete         on public.contact_messages to authenticated;
grant select, insert, update, delete on public.blocked_ips      to authenticated;

-- Vues : jamais anon ; authenticated en lecture (dashboards admin)
revoke all on public.v_daily_stats    from anon;
revoke all on public.v_top_pages      from anon;
revoke all on public.v_top_countries  from anon;
revoke all on public.v_conversions    from anon;
grant select on public.v_daily_stats   to authenticated;
grant select on public.v_top_pages     to authenticated;
grant select on public.v_top_countries to authenticated;
grant select on public.v_conversions   to authenticated;

-- ----------------------------------------------------------------------------
-- 13. Tracker front — noms d'événements EXACTS attendus par les vues et
--     l'agrégation quotidienne (toute autre valeur est acceptée en base mais
--     n'alimentera aucune vue) :
--       pageview        — path = chemin visité (ex. /projets/mon-projet)
--       project_open    — meta: {"slug": "<slug projet>"}
--       github_click    — meta: {"repo": "<repo ou url>"}
--       cv_download     — path = page d'origine du téléchargement
--       contact_submit  — émis après succès du POST /api/contact
--     Aucun autre nom requis. Scroll depth / durée de page peuvent exister
--     côté tracker sans impacter les vues (colonne type text, libre).
-- ============================================================================
