// Tests comportementaux de supabase/migrations/0002_rls.sql.
// Postgres jetable en mémoire (PGlite) — la base réelle n'est JAMAIS touchée.
// Simule les rôles Supabase (anon / authenticated / service_role) via SET ROLE
// et le contexte JWT via les presets auth.uid()/auth.jwt().
//
// Grants storage.objects alignés sur les défauts Supabase (l'API y expose
// les objets et c'est bien RLS qui doit trancher) — contrairement au schéma
// public, où c'est 0001 §12 qui fixe les privilèges.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'

const ADMIN = '11111111-1111-1111-1111-111111111111'
const USER = '22222222-2222-2222-2222-222222222222'

let db: PGlite

const superUser = () => db.query('reset role')

const asAnon = async () => {
  await superUser()
  await db.query(`select set_config('app.current_uid', '', false)`)
  await db.query(`select set_config('app.jwt', '{}', false)`)
  await db.query('set role anon')
}

const asAuthenticated = async (uid: string, aal: 'aal1' | 'aal2' = 'aal2') => {
  await superUser()
  await db.query(`select set_config('app.current_uid', '${uid}', false)`)
  await db.query(`select set_config('app.jwt', '${JSON.stringify({ aal })}', false)`)
  await db.query('set role authenticated')
}

const expectFails = async (p: Promise<unknown>) => {
  let threw = false
  try { await p } catch { threw = true }
  expect(threw).toBe(true)
}

beforeAll(async () => {
  db = new PGlite()

  // ---- Shims Supabase : auth.*, rôles, storage.* ----
  await db.exec(`
    create schema if not exists auth;
    create table if not exists auth.users (id uuid primary key);
    create or replace function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('app.current_uid', true), '')::uuid
    $$;
    create or replace function auth.jwt() returns jsonb language sql stable as $$
      select coalesce(nullif(current_setting('app.jwt', true), '')::jsonb, '{}'::jsonb)
    $$;
    create role anon;
    create role authenticated;
    create role service_role;
    create schema if not exists storage;
    create table if not exists storage.buckets (
      id text primary key,
      name text not null,
      public boolean not null default false,
      file_size_limit bigint,
      allowed_mime_types text[]
    );
    create table if not exists storage.objects (
      id uuid primary key default gen_random_uuid(),
      bucket_id text not null references storage.buckets(id),
      name text not null,
      owner uuid,
      created_at timestamptz not null default now()
    );
    grant usage on schema storage to anon, authenticated;
    grant all on storage.objects to anon, authenticated;
    grant select on storage.buckets to anon, authenticated;
    alter table storage.objects enable row level security;
  `)

  // ---- Migrations réelles ----
  await db.exec(readFileSync('supabase/migrations/0001_init.sql', 'utf8'))
  await db.exec(readFileSync('supabase/migrations/0002_rls.sql', 'utf8'))

  // ---- Jeu de données ----
  await db.query(`insert into auth.users (id) values ('${ADMIN}'), ('${USER}')`)
  await db.query(`insert into admin_users (user_id) values ('${ADMIN}')`)
  await db.query(`insert into projects (slug, title, status, position) values
    ('pub-projet', 'Projet publié', 'published', 0),
    ('draft-projet', 'Projet brouillon', 'draft', 1)`)
  await db.query(`insert into services (title, status, position) values
    ('Service publié', 'published', 0),
    ('Service brouillon', 'draft', 1)`)
  await db.query(`insert into site_settings (key, value) values
    ('cv', '{"path":"cv/cv.pdf"}'::jsonb),
    ('seo', '{"title":"site"}'::jsonb),
    ('maintenance_mode', '{"enabled":false}'::jsonb),
    ('theme', '{"accent":"#00DDB0"}'::jsonb),
    ('internal_secret', '{"s":"ne-pas-lire"}'::jsonb)`)
  const session = await db.query(
    `insert into visitor_sessions (visitor_hash, country, device, is_bot, consent)
     values ('${'a'.repeat(64)}', 'CG', 'desktop', false, true) returning id`)
  const sessionId = session.rows[0].id as string
  await db.query(
    `insert into events (session_id, type, path) values
     ('${sessionId}', 'pageview', '/'),
     ('${sessionId}', 'cv_download', '/a-propos')`)
  await db.query(`insert into security_events (type, severity, ip_hash, path)
     values ('scan_path', 'medium', '${'b'.repeat(64)}', '/.env')`)
  await db.query(`insert into contact_messages (name, email, message, status)
     values ('Jean Test', 'jean@example.com', 'Message de test assez long pour passer les contraintes', 'new')`)
  await db.query(`insert into blocked_ips (ip, reason) values ('203.0.113.9', 'honeypot')`)
  await db.query(`insert into daily_stats (day, data) values (current_date, '{"events":2}'::jsonb)`)
  await db.query(`insert into storage.objects (bucket_id, name) values
     ('media', 'avatars/photo.png'),
     ('private', 'exports/backup.sql')`)
}, 60000)

afterAll(async () => {
  await superUser()
  await db.close()
})

describe('anon — aucun droit au-delà du catalogue publié', () => {
  it('ne voit que les projets publiés', async () => {
    await asAnon()
    const r = await db.query('select slug from projects order by slug')
    expect(r.rows.map(x => x.slug)).toEqual(['pub-projet'])
  })

  it('ne voit que les services publiés', async () => {
    await asAnon()
    const r = await db.query('select title from services order by title')
    expect(r.rows.map(x => x.title)).toEqual(['Service publié'])
  })

  it('ne lit que les clés publiques de site_settings', async () => {
    await asAnon()
    const r = await db.query('select key from site_settings order by key')
    expect(r.rows.map(x => x.key)).toEqual(['cv', 'maintenance_mode', 'seo', 'theme'])
  })

  it('ne peut pas lire events (permission refusée)', async () => {
    await asAnon()
    await expectFails(db.query('select * from events'))
  })

  it('ne peut pas lire contact_messages (permission refusée)', async () => {
    await asAnon()
    await expectFails(db.query('select * from contact_messages'))
  })

  it('ne peut pas exécuter rate_limit_hit (EXECUTE révoqué)', async () => {
    await asAnon()
    await expectFails(db.query(`select public.rate_limit_hit('test:ip', now(), 5)`))
  })

  it('ne peut pas lire les vues (droits révoqués)', async () => {
    await asAnon()
    await expectFails(db.query('select * from v_daily_stats'))
  })
})

describe('authenticated non-admin — lecture publiée, aucune écriture', () => {
  it('ne voit que les projets publiés', async () => {
    await asAuthenticated(USER, 'aal2')
    const r = await db.query('select slug from projects order by slug')
    expect(r.rows.map(x => x.slug)).toEqual(['pub-projet'])
  })

  it('insert projet refusé (RLS)', async () => {
    await asAuthenticated(USER, 'aal2')
    await expectFails(db.query(`insert into projects (slug, title) values ('pirate-projet', 'X')`))
  })

  it('update projet : 0 ligne affectée', async () => {
    await asAuthenticated(USER, 'aal2')
    await db.query(`update projects set title = 'hack' where slug = 'pub-projet'`)
    await superUser()
    const r = await db.query(`select title from projects where slug = 'pub-projet'`)
    expect(r.rows[0].title).toBe('Projet publié')
  })

  it('delete projet : aucune suppression', async () => {
    await asAuthenticated(USER, 'aal2')
    await db.query(`delete from projects where slug = 'pub-projet'`)
    await superUser()
    const r = await db.query('select count(*)::int as n from projects')
    expect(r.rows[0].n).toBe(2)
  })

  it('lecture des tables internes : 0 ligne (RLS filtre)', async () => {
    await asAuthenticated(USER, 'aal2')
    for (const table of ['events', 'visitor_sessions', 'security_events', 'audit_log', 'daily_stats']) {
      const r = await db.query(`select count(*)::int as n from ${table}`)
      expect(r.rows[0].n).toBe(0)
    }
    // admin_users : aucun accès API, même pour un admin authentifié
    await expectFails(db.query('select count(*) from admin_users'))
  })

  it('update contact_message : aucune ligne affectée', async () => {
    await asAuthenticated(USER, 'aal2')
    await db.query(`update contact_messages set status = 'read' where email = 'jean@example.com'`)
    await superUser()
    const r = await db.query(`select status from contact_messages where email = 'jean@example.com'`)
    expect(r.rows[0].status).toBe('new')
  })

  it('RPC rate_limit_hit refusée (EXECUTE révoqué)', async () => {
    await asAuthenticated(USER, 'aal2')
    await expectFails(db.query(`select public.rate_limit_hit('test:ip', now(), 5)`))
  })
})

describe('admin aal2 — périmètre complet', () => {
  it('voit publiés + brouillons', async () => {
    await asAuthenticated(ADMIN, 'aal2')
    const r = await db.query('select slug from projects order by slug')
    expect(r.rows.map(x => x.slug)).toEqual(['draft-projet', 'pub-projet'])
  })

  it('insert / update / delete projet OK', async () => {
    await asAuthenticated(ADMIN, 'aal2')
    const ins = await db.query(`insert into projects (slug, title, status) values ('admin-projet', 'Projet admin', 'draft') returning id`)
    expect(ins.rows.length).toBe(1)
    const id = ins.rows[0].id as string
    await db.query(`update projects set title = 'Projet admin v2' where id = '${id}'`)
    await db.query(`delete from projects where id = '${id}'`)
    const r = await db.query(`select count(*)::int as n from projects where id = '${id}'`)
    expect(r.rows[0].n).toBe(0)
  })

  it('lit les tables internes (données présentes)', async () => {
    await asAuthenticated(ADMIN, 'aal2')
    const tables = ['events', 'visitor_sessions', 'security_events', 'audit_log', 'daily_stats'] as const
    for (const table of tables) {
      const r = await db.query(`select count(*)::int as n from ${table}`)
      expect(r.rows[0].n).toBeGreaterThanOrEqual(1)
    }
    // admin_users : aucun accès API (choix explicite) — is_admin() reste OK en DEFINER
    await expectFails(db.query('select count(*) from admin_users'))
  })

  it('insert contact_message refusé (service_role uniquement)', async () => {
    await asAuthenticated(ADMIN, 'aal2')
    await expectFails(db.query(
      `insert into contact_messages (name, email, message) values ('Pirate', 'p@example.com', 'ceci est un message pirate de test')`))
  })

  it('update contact_message OK (statut lu)', async () => {
    await asAuthenticated(ADMIN, 'aal2')
    await db.query(`update contact_messages set status = 'read' where email = 'jean@example.com'`)
    await superUser()
    const r = await db.query(`select status from contact_messages where email = 'jean@example.com'`)
    expect(r.rows[0].status).toBe('read')
  })

  it('block / unblock IP OK (blocked_ips)', async () => {
    await asAuthenticated(ADMIN, 'aal2')
    await db.query(`delete from blocked_ips where ip = '203.0.113.9'`)
    const r = await db.query(`select count(*)::int as n from blocked_ips where ip = '203.0.113.9'`)
    expect(r.rows[0].n).toBe(0)
  })

  it('v_conversions lisible (security_invoker respecte RLS)', async () => {
    await asAuthenticated(ADMIN, 'aal2')
    const r = await db.query('select day from v_conversions')
    expect(r.rows.length).toBeGreaterThanOrEqual(1)
  })
})

describe('admin aal1 — MFA obligatoire, aucun droit', () => {
  it('insert projet refusé sans aal2', async () => {
    await asAuthenticated(ADMIN, 'aal1')
    await expectFails(db.query(`insert into projects (slug, title) values ('aal1-projet', 'X')`))
  })

  it('ne voit pas les brouillons', async () => {
    await asAuthenticated(ADMIN, 'aal1')
    const r = await db.query('select slug from projects order by slug')
    expect(r.rows.map(x => x.slug)).toEqual(['pub-projet'])
  })

  it('lecture internes : 0 ligne', async () => {
    await asAuthenticated(ADMIN, 'aal1')
    const r = await db.query('select count(*)::int as n from events')
    expect(r.rows[0].n).toBe(0)
  })
})

describe('storage — buckets media (public) et private (admin)', () => {
  it('buckets configurés correctement', async () => {
    await superUser()
    const r = await db.query('select id, public, file_size_limit from storage.buckets order by id')
    const media = r.rows.find(x => x.id === 'media')
    const priv = r.rows.find(x => x.id === 'private')
    expect(media?.public).toBe(true)
    expect(priv?.public).toBe(false)
    expect(Number(media?.file_size_limit)).toBe(10485760)
  })

  it('anon lit media, jamais private', async () => {
    await asAnon()
    const r = await db.query('select bucket_id, name from storage.objects')
    expect(r.rows.length).toBe(1)
    expect(r.rows[0].bucket_id).toBe('media')
  })

  it('anon ne peut pas écrire dans media', async () => {
    await asAnon()
    await expectFails(db.query(`insert into storage.objects (bucket_id, name) values ('media', 'hack/x.png')`))
  })

  it('non-admin ne peut pas écrire dans media ni private', async () => {
    await asAuthenticated(USER, 'aal2')
    await expectFails(db.query(`insert into storage.objects (bucket_id, name) values ('media', 'hack/y.png')`))
    await expectFails(db.query(`insert into storage.objects (bucket_id, name) values ('private', 'hack/z.sql')`))
  })

  it('admin aal2 écrit dans media et lit/écrit private', async () => {
    await asAuthenticated(ADMIN, 'aal2')
    await db.query(`insert into storage.objects (bucket_id, name) values ('media', 'cv/cv-2026.pdf')`)
    const priv = await db.query(`select name from storage.objects where bucket_id = 'private'`)
    expect(priv.rows.length).toBe(1)
    await db.query(`insert into storage.objects (bucket_id, name) values ('private', 'exports/audit.csv')`)
    await db.query(`delete from storage.objects where bucket_id = 'media' and name = 'cv/cv-2026.pdf'`)
    await superUser()
    const media = await db.query(`select count(*)::int as n from storage.objects where bucket_id = 'media' and name = 'cv/cv-2026.pdf'`)
    expect(media.rows[0].n).toBe(0)
  })
})
