begin;

create table public.budi_now_content (
  id text primary key check (id = 'current'),
  content jsonb not null check (jsonb_typeof(content) = 'object' and not (content ? 'updatedOn')),
  updated_on date not null default (now() at time zone 'Africa/Cairo')::date
);

alter table public.budi_now_content enable row level security;
revoke all on public.budi_now_content from public, anon, authenticated, service_role;
grant select on public.budi_now_content to anon, authenticated;
grant select, insert, update on public.budi_now_content to service_role;
create policy budi_now_public_read on public.budi_now_content for select to anon, authenticated using (id = 'current');

create function public.update_budi_now(p_content jsonb, p_default jsonb) returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.budi_now_content as saved (id, content)
  select 'current', p_content
  where p_content is distinct from p_default
    or exists (select 1 from public.budi_now_content where id = 'current')
  on conflict (id) do update
    set content = excluded.content, updated_on = excluded.updated_on
    where saved.content is distinct from excluded.content;
$$;

revoke all on function public.update_budi_now(jsonb, jsonb) from public, anon, authenticated, service_role;
grant execute on function public.update_budi_now(jsonb, jsonb) to service_role;

notify pgrst, 'reload schema';
commit;
