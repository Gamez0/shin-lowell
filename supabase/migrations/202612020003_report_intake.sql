begin;

-- A trusted integration may submit revisions. Publication requires a separate DB write.
create function public.ingest_shin_lowell_report(
  p_report_id uuid, p_revision integer, p_schema_version integer,
  p_as_of timestamptz, p_fund_id text, p_session text, p_payload jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  saved shin_lowell_private.report_revisions%rowtype;
begin
  insert into shin_lowell_private.report_revisions
    (report_id, revision, schema_version, as_of, fund_id, session, payload)
  values (p_report_id, p_revision, p_schema_version, p_as_of, p_fund_id, p_session, p_payload)
  on conflict (report_id, revision) do nothing;
  if found then return true; end if;

  select * into strict saved from shin_lowell_private.report_revisions
    where report_id = p_report_id and revision = p_revision;
  if (saved.schema_version, saved.as_of, saved.fund_id, saved.session, saved.payload)
      is distinct from (p_schema_version, p_as_of, p_fund_id, p_session, p_payload) then
    raise unique_violation using message = 'Report revision already exists with different content';
  end if;
  return false;
end;
$$;

revoke all on function public.ingest_shin_lowell_report(uuid, integer, integer, timestamptz, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.ingest_shin_lowell_report(uuid, integer, integer, timestamptz, text, text, jsonb)
  to service_role;

commit;
