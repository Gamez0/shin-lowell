begin;

create schema if not exists shin_lowell_private;
revoke all on schema shin_lowell_private from public, anon, authenticated;

create table shin_lowell_private.report_revisions (
  report_id uuid not null,
  revision integer not null check (revision > 0),
  schema_version integer not null check (schema_version = 1),
  as_of timestamptz not null,
  fund_id text not null check (fund_id in ('innovation','opportunity','compound','risk','reserve')),
  session text not null check (session in ('morning','intraday','evening')),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  received_at timestamptz not null default now(),
  primary key (report_id, revision)
);

-- Approved public fields are entered explicitly. The private payload is never projected.
create table shin_lowell_private.report_publications (
  report_id uuid primary key,
  revision integer not null,
  title text not null check (length(btrim(title)) between 1 and 180),
  summary text not null check (length(btrim(summary)) between 1 and 4000),
  source_label text not null check (length(btrim(source_label)) between 1 and 180),
  approved_at timestamptz not null default now(),
  withdrawn_at timestamptz,
  foreign key (report_id, revision)
    references shin_lowell_private.report_revisions (report_id, revision)
);

alter table shin_lowell_private.report_revisions enable row level security;
alter table shin_lowell_private.report_publications enable row level security;
revoke all on all tables in schema shin_lowell_private from public, anon, authenticated;

create function public.list_shin_lowell_reports()
returns table (
  report_id uuid, revision integer, as_of timestamptz, fund_id text,
  session text, title text, summary text, source_label text
)
language sql
stable
security definer
set search_path = ''
as $$
  select r.report_id, r.revision, r.as_of, r.fund_id, r.session,
         p.title, p.summary, p.source_label
  from shin_lowell_private.report_publications as p
  join shin_lowell_private.report_revisions as r
    on r.report_id = p.report_id and r.revision = p.revision
  where p.withdrawn_at is null
  order by r.as_of desc, r.report_id;
$$;

revoke all on function public.list_shin_lowell_reports() from public;
grant execute on function public.list_shin_lowell_reports() to anon, authenticated;

commit;
