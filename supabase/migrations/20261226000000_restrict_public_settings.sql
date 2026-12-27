-- Run with the matching application release. Server-side support and admin
-- use the service role. Anonymous content and version reads select named columns.
begin;
revoke select on table public.settings from public, anon, authenticated;
grant select (
  id, maintenance, "showLoader", "contactEmail", "workStatus", "workNote",
  "workNoteFr", "workUntil", "heroImage", "aboutImage", updated_at
) on table public.settings to anon, authenticated;
drop policy if exists "public read settings" on public.settings;
create policy "public read settings" on public.settings for select to anon, authenticated
  using (id = 'site');
commit;
