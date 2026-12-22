# Village Unhu dashboard: project rules

## Stack

- React + Vite (existing static site, keep its build tool). Supabase for Postgres, Auth, Storage, Edge Functions.
- Styling: the public site uses plain CSS (styles.css). Do not touch it for dashboard work. Tailwind v4 is used ONLY in src/dashboard/, via src/dashboard/dashboard.css (no preflight, scans src/dashboard only, lazy-loaded). Never import Tailwind anywhere else.
- Hosting: Cloudflare Workers (static assets), confirmed 18 Dec 2026. Config in wrangler.jsonc (SPA fallback on); every push to main auto-deploys. Domain villageunhu.com is live on the Worker (22 Dec 2026): the client owns it in their own Porkbun account, and its DNS is in our Cloudflare account.

## Hard rules (never break these)

1. Row Level Security ON for every table in the public schema. No table ships without policies.
2. Wrap auth calls in policies as (select auth.uid()). Never trust user_metadata for roles.
3. Roles live in the user_roles table only. Use the is_owner() security-definer helper (set search_path = '').
4. Public signups stay DISABLED. Artists are created by invite only, from an Edge Function.
5. The Supabase secret key (sb_secret_...) is used ONLY in Edge Functions. Never in the React app, never committed.
6. The React app uses the publishable key (sb_publishable_...) only, read from env vars.
7. All schema changes are migration files (supabase/migrations). No dashboard-only edits.
8. All data writes go through src/data/ (the data-access module). Components never call supabase.from() directly.
9. The public site must still render from static fallback content if Supabase is down or paused.
10. Images are compressed in the browser before upload (see Phase 2 prompt). Weak mobile networks are the norm.
11. Site text, the photo library and the activity log are owner-write only. Owner edits apply immediately and are never held for approval.
12. No piling up code. A change that replaces or fixes something must remove the old version in the same commit: no dead code, no commented-out blocks, no duplicate implementations left "just in case". Check for this before calling any step done.

## Working style

- Small steps. After each step: run build, run lint, tell me exactly how to test it.
- Do not add libraries without asking. Do not refactor unrelated code.
- Plain English explanations. I am the only developer.
- Update PROJECT-MEMORY.md at the end of every session.
