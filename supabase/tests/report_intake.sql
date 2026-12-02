begin;

set local role anon;
do $$
begin
  if has_function_privilege(current_user,
    'public.ingest_shin_lowell_report(uuid,integer,integer,timestamptz,text,text,jsonb)', 'execute') then
    raise exception 'Anonymous intake is enabled';
  end if;
end;
$$;
reset role;

set local role service_role;
do $$
declare
  id uuid := 'b2af301a-4ae8-4d1e-8666-0387147d8560';
  as_of timestamptz := '2026-12-02T00:00:00Z';
begin
  if not public.ingest_shin_lowell_report(id, 1, 1, as_of, 'risk', 'morning', '{}') then
    raise exception 'First revision was not inserted';
  end if;
  if public.ingest_shin_lowell_report(id, 1, 1, as_of, 'risk', 'morning', '{}') then
    raise exception 'Identical revision was inserted twice';
  end if;
  begin
    perform public.ingest_shin_lowell_report(id, 1, 1, as_of, 'risk', 'evening', '{}');
    raise exception 'Conflicting revision was accepted';
  exception when unique_violation then
    null;
  end;
end;
$$;

rollback;
