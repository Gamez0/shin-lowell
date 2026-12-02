begin;

insert into auth.users (id) values
  ('a09d062e-4111-4317-8e87-33bf66f3c999'),
  ('a09d062e-4111-4317-8e87-33bf66f3c998');

insert into shin_lowell_private.administrators (user_id)
values ('a09d062e-4111-4317-8e87-33bf66f3c999');

insert into shin_lowell_private.report_revisions
  (report_id, revision, schema_version, as_of, fund_id, session, payload)
values ('a09d062e-4111-4317-8e87-33bf66f3c997', 1, 1, now(), 'risk', 'morning', '{"synthetic":true}');

set local role anon;
do $$
begin
  if has_function_privilege(current_user, 'public.list_shin_lowell_admin_reports()', 'EXECUTE') then
    raise exception 'anon has admin RPC access';
  end if;
end;
$$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', 'a09d062e-4111-4317-8e87-33bf66f3c998', true);
do $$
begin
  perform public.list_shin_lowell_admin_reports();
  raise exception 'Non-administrator accessed private reports';
exception when insufficient_privilege then
  null;
end;
$$;

select set_config('request.jwt.claim.sub', 'a09d062e-4111-4317-8e87-33bf66f3c999', true);
do $$
begin
  if not exists (
    select 1 from public.list_shin_lowell_admin_reports() r
    where r.report_id = 'a09d062e-4111-4317-8e87-33bf66f3c997'
      and r.payload = '{"synthetic":true}'::jsonb
  ) then
    raise exception 'Administrator cannot read the private report';
  end if;
end;
$$;

rollback;
