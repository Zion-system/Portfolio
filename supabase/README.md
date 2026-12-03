# Supabase — migrations du portfolio

Migrations **non appliquées automatiquement** : à copier manuellement dans le
SQL Editor du projet Supabase, dans l'ordre suivant. Aucune clé, aucun secret
dans ce dossier.

## Ordre d'application

1. **`migrations/0001_init.sql`** — tables, contraintes, index, triggers
   `updated_at`, `audit_trigger()`, vues agrégées (`v_daily_stats`,
   `v_top_pages`, `v_top_countries`, `v_conversions`).
   ⚠️ Active RLS **sans aucune politique** : après 0001, `anon` et
   `authenticated` ne lisent/écrivent rien. C'est voulu — les politiques
   arrivent en 0002.
2. **`migrations/0002_rls.sql`** — politiques RLS + buckets Storage
   (`media` public-read / `private` admin). À appliquer après 0001 ;
   indépendant de 0003. Vérification :
   `select tablename, policyname from pg_policies where schemaname in ('public','storage') order by 1, 2;`
   et `select id, public, file_size_limit from storage.buckets;`
   `npm run test` (tests/rls.test.ts) rejoue 0001 + 0002 sur un Postgres
   jetable et valide la matrice d'accès en 29 tests.
3. **Activer pg_cron** dans le dashboard : Database → Extensions → `pg_cron`.
4. **`migrations/0003_retention.sql`** — agrégation quotidienne dans
   `daily_stats` + purge rétention (events/sessions 12 mois,
   security_events 90 jours, audit_log 24 mois), planifiée avec pg_cron
   (jobs `portfolio-aggregate-daily` 02:20 UTC, `portfolio-purge-weekly`
   dimanche 02:40 UTC).

Vérification après 0003 :

```sql
select jobname, schedule, active from cron.job;
select public.aggregate_daily_stats((now() - interval '1 day')::date);
select * from public.daily_stats order by day desc limit 5;
```

## Créer le premier administrateur

Le rôle admin est vérifié **en base** (RLS + `is_admin()` exige `aal2`,
c.-à-d. MFA TOTP vérifié — jamais seulement côté React).

1. Supabase Dashboard → **Authentication → Users → Add user** : créez le
   compte avec email + mot de passe (inscription publique à désactiver dans
   Authentication → Providers → Email : désactiver « Allow new users to
   sign up »).
2. Récupérez l'`id` (uuid) de l'utilisateur créé, puis, dans le SQL Editor :

   ```sql
   insert into public.admin_users (user_id)
   values ('00000000-0000-0000-0000-000000000000')  -- ← uuid de auth.users
   on conflict (user_id) do nothing;
   ```

3. Connectez-vous une première fois sur `/admin/login`, **enrôlez le TOTP**
   (QR code généré par l'application d'authentification) : tant que le MFA
   n'est pas vérifié, le JWT reste `aal1` et `is_admin()` renvoie `false` —
   l'admin est donc inopérant même avec un compte valide.
4. Pour un second administrateur : répéter 1–3. Pour en exclure un :
   `delete from public.admin_users where user_id = '…';`

## Ce dont dépendent les données

- `motif` = identifiant d'un motif du Motion Studio côté client (`/studio`).
- `position` = ordre d'affichage (entier ≥ 0) ; l'admin réordonne par
  drag-and-drop à partir de l'étape 4.
- `slug` = généré à la création depuis le titre, **persisté et unique** ;
  ne plus jamais le recalculer (les URLs externes ne cassent pas si le
  titre change).
- `service_role` (uniquement dans les Vercel Functions, jamais côté front)
  bypass RLS ; `anon`/`authenticated` sont, eux, entièrement soumis aux
  politiques de 0002.

## Rétention (0003)

| Donnée | Rétention |
|---|---|
| `events`, `visitor_sessions` | 12 mois (données agrégées conservées dans `daily_stats`) |
| `security_events` | 90 jours (IP brute uniquement ici) |
| `audit_log` | 24 mois |
| `rate_limits` | fenêtres > 1 jour purgées |

## Privilèges API (0001, section 12)

| Rôle | Droits (ce que GRANT autorise, si RLS autorise déjà la ligne) |
|---|---|
| `anon` | `SELECT` sur `projects`, `services`, `site_settings` **uniquement** |
| `authenticated` | `SELECT` sur `audit_log`, `security_events`, `visitor_sessions`, `events`, `daily_stats` (lecture seule) + `SELECT/INSERT/UPDATE/DELETE` sur `projects`, `services`, `site_settings`, `blocked_ips` + `SELECT/UPDATE/DELETE` sur `contact_messages` |
| `service_role` | `ALL` — uniquement dans les Vercel Functions, jamais côté navigateur |
| `rate_limits` | aucun rôle API — via RPC `rate_limit_hit()` en `service_role` |
| `admin_users` | aucun accès API (aucune policy ; privilèges révoqués) — géré en SQL ; `is_admin()` est `SECURITY DEFINER` |
| vues `v_*` | jamais `anon` ; `authenticated` en lecture |

Rappel : `GRANT` décide des **tables**, les politiques RLS (0002) décident des
**lignes**. Sans policy `is_admin()` (aal2), même `authenticated` ne franchit
pas les barrières. Les privilèges par défaut de Supabase (`ALL` pour
anon/authenticated sur le schéma `public`) sont explicitement révoqués ici.

## Événements canoniques du tracker (0001, section 13)

Noms exacts émis par `useTracker` (étape 7) et attendus par les vues et
`aggregate_daily_stats()` :

| `type` | Où / quand | meta |
|---|---|---|
| `pageview` | chaque navigation | — |
| `project_open` | ouverture d'une fiche projet | `{"slug": "…"}` |
| `github_click` | clic vers GitHub | `{"repo": "…"}` |
| `cv_download` | téléchargement du CV | — |
| `contact_submit` | après succès du POST `/api/contact` | — |

Toute autre valeur est acceptée en base mais n'alimente **aucune** vue.
`scroll_depth`, `page_duration`… restent libres côté tracker. Envoi uniquement
après consentement (RGPD), payloads sans identifiant persistant avant
consentement, tout le trafic analytics passe par `ip_hash` (sel rotatif).

## Fonctions (0001 §11 + 0003)

- `rate_limit_hit(p_key, p_window, p_max) returns boolean` — atomique,
  `SECURITY DEFINER`, `EXECUTE` réservé à `service_role`. `true` = accepté.
- `aggregate_daily_stats()` / `purge_expired_rows()` — `EXECUTE` révoqué pour
  PUBLIC/anon/authenticated (pg_cron planifie via le propriétaire : non affecté).

## En cas d'erreur dans le SQL Editor

- `relation already exists` → les `create table if not exists` évitent
  l'erreur ; si elle survient malgré tout, une table a été créée manuellement :
  la comparer au schéma avant toute action destructive.
- `pg_cron non activée` (0003) → activer l'extension puis réexécuter.
- `function auth.uid() does not exist` → le fichier est exécuté hors contexte
  Supabase : n'utiliser que le SQL Editor (ou `supabase db sql`), pas un
  client Postgres générique.
