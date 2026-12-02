begin;

-- Provision administrators via a trusted database session after creating Auth users.
create table shin_lowell_private.administrators (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);

alter table shin_lowell_private.administrators enable row level security;
revoke all on shin_lowell_private.administrators from public, anon, authenticated;

create function public.list_shin_lowell_admin_reports()
returns table (
  report_id uuid, revision integer, schema_version integer, as_of timestamptz,
  fund_id text, session text, payload jsonb, received_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from shin_lowell_private.administrators a
    where a.user_id = auth.uid()
  ) then
    raise insufficient_privilege using message = 'Administrator access required';
  end if;

  return query
    select r.report_id, r.revision, r.schema_version, r.as_of,
           r.fund_id, r.session, r.payload, r.received_at
    from shin_lowell_private.report_revisions r
    order by r.as_of desc, r.report_id, r.revision desc;
end;
$$;

revoke all on function public.list_shin_lowell_admin_reports() from public, anon;
grant execute on function public.list_shin_lowell_admin_reports() to authenticated;

commit;
