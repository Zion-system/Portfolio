-- ============================================================================
-- 0002_rls.sql — Politiques RLS + buckets Storage.
-- Ordre : après 0001_init.sql (les tables/vues/fonctions doivent exister).
-- Indépendant de 0003_retention.sql (l'ordre 0002 ↔ 0003 est libre).
--
-- Rappel : GRANT décide des tables (0001 §12), RLS décide des lignes (ici).
-- service_role bypass RLS par construction : il reste confiné aux Vercel
-- Functions. Aucun rôle API ne contourne ces politiques.
--
-- Matrice cible :
--   anon          → SELECT published (projects, services) + SELECT des clés
--                   publiques de site_settings (cv, seo, maintenance_mode,
--                   theme). RIEN d'autre — pas de comptage, pas de session,
--                   pas de contact_messages.
--   authenticated → lecture publique identique + lecture is_admin() des
--                   tables internes ; écritures catalogue/messages/blocages
--                   strictement is_admin() (aal2).
--   audit_log     → SELECT is_admin() uniquement ; AUCUNE écriture API.
--   security_events → SELECT is_admin() uniquement ; AUCUNE écriture API.
--   rate_limits   → AUCUNE politique (service_role via rate_limit_hit()).
--   admin_users   → AUCUN accès API (0001 §12 révoque les privilèges).
--                   Géré en SQL ; is_admin() y accède via SECURITY DEFINER.
--   Storage       → media : lecture publique, écriture admin ; private :
--                   admin uniquement.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. projects — lecture du publié, admin total
-- ----------------------------------------------------------------------------
drop policy if exists projects_select_public on public.projects;
create policy projects_select_public on public.projects
  for select to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists projects_admin_all on public.projects;
create policy projects_admin_all on public.projects
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. services — lecture du publié, admin total
-- ----------------------------------------------------------------------------
drop policy if exists services_select_public on public.services;
create policy services_select_public on public.services
  for select to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists services_admin_all on public.services;
create policy services_admin_all on public.services
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. site_settings — lecture publique limitée aux clés whitelistes, admin total
-- ----------------------------------------------------------------------------
drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings
  for select to anon, authenticated
  using (key in ('cv', 'seo', 'maintenance_mode', 'theme') or public.is_admin());

drop policy if exists site_settings_admin_all on public.site_settings;
create policy site_settings_admin_all on public.site_settings
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. contact_messages — admin : lecture + statut + suppression.
--    AUCUNE policy INSERT : les messages entrent via POST /api/contact
--    (service_role). Aucun accès anon.
-- ----------------------------------------------------------------------------
drop policy if exists contact_messages_admin_select on public.contact_messages;
create policy contact_messages_admin_select on public.contact_messages
  for select to authenticated
  using (public.is_admin());

drop policy if exists contact_messages_admin_update on public.contact_messages;
create policy contact_messages_admin_update on public.contact_messages
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists contact_messages_admin_delete on public.contact_messages;
create policy contact_messages_admin_delete on public.contact_messages
  for delete to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. visitor_sessions — admin : lecture seule (les écritures passent par
--    /api/collect en service_role)
-- ----------------------------------------------------------------------------
drop policy if exists visitor_sessions_admin_select on public.visitor_sessions;
create policy visitor_sessions_admin_select on public.visitor_sessions
  for select to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. events — admin : lecture seule (idem /api/collect)
-- ----------------------------------------------------------------------------
drop policy if exists events_admin_select on public.events;
create policy events_admin_select on public.events
  for select to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. security_events — admin : lecture seule (les écritures passent par les
--    Vercel Functions ; /admin/security ne fait que lire + bloquer des IPs)
-- ----------------------------------------------------------------------------
drop policy if exists security_events_admin_select on public.security_events;
create policy security_events_admin_select on public.security_events
  for select to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. blocked_ips — admin : cycle complet (bloquer, ajuster, débloquer)
-- ----------------------------------------------------------------------------
drop policy if exists blocked_ips_admin_all on public.blocked_ips;
create policy blocked_ips_admin_all on public.blocked_ips
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 9. daily_stats — admin : lecture seule (rempli par pg_cron / service_role)
-- ----------------------------------------------------------------------------
drop policy if exists daily_stats_admin_select on public.daily_stats;
create policy daily_stats_admin_select on public.daily_stats
  for select to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. audit_log — admin : lecture seule, IMMUABLE via l'API
-- ----------------------------------------------------------------------------
drop policy if exists audit_log_admin_select on public.audit_log;
create policy audit_log_admin_select on public.audit_log
  for select to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 11. admin_users — AUCUNE politique, par choix explicite :
--     accès API entièrement refusé (0001 §12 révoque les privilèges anon et
--     authenticated). La table se gère en SQL (ajout/retrait d'un admin) ;
--     is_admin() y lit via SECURITY DEFINER, sans policy.
-- ----------------------------------------------------------------------------

-- ----------------------------------------------------------------------------
-- 12. rate_limits — AUCUNE politique volontairement : seul service_role y
--     accède, via la fonction rate_limit_hit() (SECURITY DEFINER).
--     Le journal reste activé depuis 0001 : défaut = aucun accès API.
-- ----------------------------------------------------------------------------

-- ----------------------------------------------------------------------------
-- 13. Storage — buckets media (public-read) et private (admin)
--     Limites : 10 Mo par fichier ; media : images + PDF uniquement.
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 10485760,
  array['image/png','image/jpeg','image/webp','image/avif','image/gif','image/svg+xml','application/pdf']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit)
values ('private', 'private', false, 10485760)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit;

-- Pas de `alter table storage.objects enable row level security` :
-- RLS est déjà activé sur storage.objects dans Supabase, et la table appartient
-- à supabase_storage_admin — le rôle du SQL Editor n'a pas le droit de l'ALTER
-- (ERREUR 42501 "must be owner of table objects"). Les CREATE POLICY ci-dessous
-- suffisent et sont pris en charge.

-- media : lecture publique (images/CV servis sur le site public)
drop policy if exists media_public_read on storage.objects;
create policy media_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'media');

-- media : écriture admin uniquement
drop policy if exists media_admin_insert on storage.objects;
create policy media_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists media_admin_update on storage.objects;
create policy media_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists media_admin_delete on storage.objects;
create policy media_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- private : aucun accès public ; admin uniquement
drop policy if exists private_admin_select on storage.objects;
create policy private_admin_select on storage.objects
  for select to authenticated
  using (bucket_id = 'private' and public.is_admin());

drop policy if exists private_admin_insert on storage.objects;
create policy private_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'private' and public.is_admin());

drop policy if exists private_admin_update on storage.objects;
create policy private_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'private' and public.is_admin())
  with check (bucket_id = 'private' and public.is_admin());

drop policy if exists private_admin_delete on storage.objects;
create policy private_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'private' and public.is_admin());

-- ----------------------------------------------------------------------------
-- 14. Vérification manuelle après application :
--   select schemaname, tablename, policyname from pg_policies
--   where schemaname in ('public', 'storage') order by tablename, policyname;
--   select id, public, file_size_limit from storage.buckets;
-- ============================================================================
