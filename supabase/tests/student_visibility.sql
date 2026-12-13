\set ON_ERROR_STOP on
-- The public board, export view and employer count must agree for a single
-- employer with several distinct decisions, including unpublished records.
begin;
do $$
declare
  employer uuid;
  today date := (now() at time zone 'America/Los_Angeles')::date;
begin
  insert into public.companies(name, name_normalized, public_safe)
    values ('HubVisibilityFixture','hubvisibilityfixture',true) returning id into employer;
  insert into public.opportunities(
    company_id,title,posting_url,status,review_status,public_safe,
    audience_bucket,graduate_stage,eligibility_status,date_basis,deadline,source_check_result)
  select employer, 'HubVisibilityFixture ' || code, 'https://example.org/jobs/' || code,
    state::public.opportunity_status, decision::public.review_status, safe,
    'undergraduate','not_msc','confirmed','stated',today + delta,'unknown'
  from (values
    ('open','open_verified','approved',true,1),
    ('expired','open_verified','approved',true,-1),
    ('closed','closed','approved',false,3),
    ('draft','open_unverified','pending',false,5),
    ('declined','open_unverified','rejected',false,4),
    ('private','open_verified','approved',false,1)
  ) as sample(code,state,decision,safe,delta);
  if public.hub_deadline_cutoff('2027-11-07','2027-11-07 01:30 ET') is distinct from '2027-11-07 06:30Z'::timestamptz
     or public.hub_deadline_cutoff('2027-03-14','2027-03-14 02:30 PT') is distinct from '2027-03-14 10:30Z'::timestamptz
  then raise exception 'unexpected daylight saving cutoff'; end if;
end $$;
set local role anon;
do $$
begin
  if (select array_agg(title) from public.public_opportunities where company_name='HubVisibilityFixture')
       is distinct from array['HubVisibilityFixture open']
    or (select array_agg(title) from public.search_public_opportunities('HubVisibilityFixture'))
       is distinct from array['HubVisibilityFixture open']
    or (select open_count from public.public_companies where name='HubVisibilityFixture') is distinct from 1
  then raise exception 'anonymous data, search or employer count did not respect decisions'; end if;
  begin
    if exists (select from public.opportunities where title like 'HubVisibilityFixture %') then
      raise exception 'anonymous role read base records';
    end if;
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
rollback;
