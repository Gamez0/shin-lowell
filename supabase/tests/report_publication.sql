-- Run as the migration owner on an isolated database after applying migrations.
begin;

insert into shin_lowell_private.report_revisions
  (report_id, revision, schema_version, as_of, fund_id, session, payload)
values
  ('5563f90f-b0d3-47ba-b85d-991f5fd75392', 1, 1, now(), 'risk', 'morning', '{"private_marker":"synthetic"}'),
  ('5563f90f-b0d3-47ba-b85d-991f5fd75392', 2, 1, now(), 'risk', 'evening', '{}');

set local role anon;
do $$
begin
  if has_schema_privilege(current_user, 'shin_lowell_private', 'USAGE') then
    raise exception 'anon can access private schema';
  end if;
  if exists (select 1 from public.list_shin_lowell_reports()
    where report_id = '5563f90f-b0d3-47ba-b85d-991f5fd75392') then
    raise exception 'unapproved revision is public';
  end if;
end;
$$;
reset role;

insert into shin_lowell_private.report_publications
  (report_id, revision, title, summary, source_label)
values ('5563f90f-b0d3-47ba-b85d-991f5fd75392', 1, 'Example', 'Approved summary', 'Synthetic test');

set local role anon;
do $$
begin
  if (select array_agg(revision) from public.list_shin_lowell_reports()
    where report_id = '5563f90f-b0d3-47ba-b85d-991f5fd75392') is distinct from array[1] then
    raise exception 'public projection did not return exactly the approved revision';
  end if;
  if exists (select 1 from public.list_shin_lowell_reports() as r
    where r.report_id = '5563f90f-b0d3-47ba-b85d-991f5fd75392'
      and to_jsonb(r) ?| array['payload', 'received_at', 'approved_at']) then
    raise exception 'public projection returned a private field';
  end if;
end;
$$;
reset role;

update shin_lowell_private.report_publications set withdrawn_at = now()
where report_id = '5563f90f-b0d3-47ba-b85d-991f5fd75392';

set local role anon;
do $$
begin
  if exists (select 1 from public.list_shin_lowell_reports()
    where report_id = '5563f90f-b0d3-47ba-b85d-991f5fd75392') then
    raise exception 'withdrawn publication remains public';
  end if;
end;
$$;

rollback;
