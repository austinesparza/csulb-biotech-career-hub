\set ON_ERROR_STOP on
begin;
do $$
declare
  employer uuid;
  role_id uuid;
  revision uuid;
  officer uuid := gen_random_uuid();
  stamp timestamptz;
  today date := (now() at time zone 'America/Los_Angeles')::date;
begin
  if public.hub_deadline_cutoff('2027-01-26','2027-01-26 12:00 ET') is distinct from '2027-01-26 17:00Z'::timestamptz
     or public.hub_deadline_cutoff('2027-07-10','2027-07-10 12:00 PT') is distinct from '2027-07-10 19:00Z'::timestamptz
     or public.hub_deadline_cutoff('2027-07-10','2027-07-10 30:00 PT') is distinct from '2027-07-11 07:00Z'::timestamptz
     or public.hub_deadline_cutoff('2027-07-10','2027-07-11 12:00 ET') is distinct from '2027-07-11 07:00Z'::timestamptz
     or public.hub_deadline_cutoff(null,'Rolling') is not null
  then raise exception 'cutoff mismatch'; end if;

  insert into auth.users(id) values(officer);
  insert into public.officers(user_id,display_name) values(officer,'Lifecycle test');
  insert into public.companies(name,name_normalized,public_safe)
    values('Lifecycle Fixture','lifecycle fixture',true) returning id into employer;
  insert into public.opportunities(company_id,title,posting_url,deadline,date_basis,status,review_status,public_safe,
    audience_bucket,audience_reason,graduate_stage,eligibility_status,scientific_lanes,source_check_result,last_checked_at)
  values(employer,'Lifecycle intern','https://example.org/role/fixture',today-1,'stated','open_verified','approved',true,
    'undergraduate','Undergraduate only','not_msc','confirmed',
    array['lab_automation','Laboratory automation and scientific software'],'error',now()-interval '10 days')
  returning id into role_id;
  if exists(select from public.public_opportunities where id=role_id)
     or exists(select from public.public_companies where id=employer)
     or exists(select from public.search_public_opportunities('Lifecycle') where id=role_id)
  then raise exception 'past deadline exposed'; end if;
  update public.opportunities set date_basis='historical_pattern' where id=role_id;
  if not exists(select from public.public_opportunities where id=role_id and deadline is null)
  then raise exception 'historical timing treated as a deadline'; end if;
  update public.opportunities set deadline=today, date_basis='stated' where id=role_id;
  if not exists(select from public.search_public_opportunities('Lifecycle','Laboratory automation and scientific software')
    where id=role_id and cardinality(scientific_lanes)=1)
    or not exists(select from public.public_companies where id=employer and open_count=1)
  then raise exception 'inclusive date or canonical discipline failed'; end if;
  update public.opportunities set deadline=null, deadline_text='Rolling' where id=role_id returning updated_at into stamp;
  select public.revise_published_opportunity(role_id,officer,stamp,'correction','Source inaccessible.',
    '{"status":"open_unverified","eligibility_status":"possible","focus_area":"bioprocess","date_basis":"unknown"}',true,true,null) into revision;
  if not exists(select from public.public_opportunities where id=role_id and status='open_unverified'
     and eligibility_status='possible' and scientific_lanes=array['Bioprocess and manufacturing science']
     and last_checked_at=now()-interval '10 days' and source_check_result='unknown')
  then raise exception 'inaccessible posting closed or refreshed'; end if;
  select updated_at into stamp from public.opportunities where id=role_id;
  perform public.revise_published_opportunity(role_id,officer,stamp,'restore','Rechecked the source.', '{}',true,true,revision);
  if not exists(select from public.public_opportunities where id=role_id and eligibility_status='confirmed'
    and scientific_lanes=array['Laboratory automation and scientific software'])
  then raise exception 'failed to restore degree evidence'; end if;
  update public.opportunities set public_safe=false where id=role_id;
  if exists(select from public.public_opportunities where id=role_id)
    or exists(select from public.public_companies where id=employer)
  then raise exception 'privacy gate lost'; end if;
end $$;
rollback;
