-- A visibility change only. Preserve officer decisions, source history and revisions.
-- Treat a reviewed DATE as inclusive in Long Beach. Only interpret an exact
-- YYYY-MM-DD HH:MM ET/PT (24-hour) matching the reviewed date. Never infer
-- calendar deadlines from free text or last_seen_at.
create or replace function public.hub_deadline_cutoff(d date, note text)
returns timestamptz language sql stable security invoker set search_path = '' as $$
  select case
    when note ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2} ([01][0-9]|2[0-3]):[0-5][0-9] (ET|PT)$'
      and left(note,10) = to_char(d,'YYYY-MM-DD')
    then (d + substring(note,12,5)::time) at time zone
      (case right(note,2) when 'ET' then 'America/New_York' else 'America/Los_Angeles' end)
    else (d + 1)::timestamp at time zone 'America/Los_Angeles'
  end
$$;

-- Map only reviewed tokens. Unmapped focus prose stays available for text search.
create or replace function public.hub_lane_labels(lanes text[], focus text)
returns text[] language sql immutable security invoker set search_path = '' as $$
  with dictionary(code,label) as (values
    ('cancer', 'Cancer and oncology'),
    ('genomics', 'Genomics and genetics'),
    ('single_cell', 'Single-cell and spatial'),
    ('bioinformatics', 'Bioinformatics and computational biology'),
    ('data_science', 'Biological data science and ML'),
    ('lab_automation', 'Laboratory automation and scientific software'),
    ('diagnostics', 'Diagnostics and clinical data'),
    ('bioprocess', 'Bioprocess and manufacturing science'),
    ('protein_drug', 'Protein science and drug discovery'),
    ('neuro', 'Neuroscience and neurodegeneration'),
    ('immunology', 'Immunology and infectious disease')
  ), tokens as (
    select lower(btrim(token)) as key, pos
    from unnest(coalesce(lanes,'{}') || string_to_array(coalesce(focus,''), ';'))
      with ordinality as t(token,pos)
  )
  select array(
    select label from tokens join dictionary on key = code or key = lower(label)
    group by label order by min(pos), label
  )
$$;
revoke execute on function public.hub_deadline_cutoff(date,text), public.hub_lane_labels(text[],text) from public;
grant execute on function public.hub_deadline_cutoff(date,text), public.hub_lane_labels(text[],text) to anon, authenticated, service_role;

create or replace view public.public_opportunities as
select o.id, c.name as company_name, o.title, o.posting_url, o.location,
       o.eligibility, o.focus_area,
       case when o.date_basis = 'stated' then o.deadline end as deadline,
       case when o.deadline is not null and o.date_basis <> 'stated'
         then 'Deadline not verified' else o.deadline_text end as deadline_text, o.start_date_text,
       o.paid_status, o.application_type, o.status, o.public_notes,
       o.relevance_score, o.last_checked_at, o.first_seen_at,
       case
         when o.posting_url is not null
          and s.source_type in ('spreadsheet', 'manual') then null
         else s.name
       end as source_name,
       o.audience_bucket, o.audience_reason,
       public.hub_lane_labels(o.scientific_lanes, o.focus_area) as scientific_lanes, o.job_functions, o.methods, o.industry_context,
       o.graduate_stage, o.eligibility_status, o.eligibility_evidence,
       o.continued_enrollment_required, o.graduation_window_start,
       o.graduation_window_end, o.work_authorization, o.application_opened_at,
       o.date_basis, o.source_check_result, o.discovery_route
from public.opportunities o
join public.companies c on c.id = o.company_id and c.public_safe
left join public.source_records s on s.id = o.source_record_id and s.public_safe
where o.public_safe and o.review_status = 'approved'
  and (o.date_basis <> 'stated' or o.deadline is null or now() < public.hub_deadline_cutoff(o.deadline, o.deadline_text))
  and o.status in ('open_verified','open_unverified')
  and (
    (o.audience_bucket = 'undergraduate' and o.graduate_stage = 'not_msc')
    or (
      o.audience_bucket in ('graduate', 'mixed')
      and o.graduate_stage in (
        'msc_year_1', 'msc_year_2', 'msc_any',
        'mixed_graduate', 'graduate_unspecified'
      )
    )
  )
  and o.eligibility_status in ('confirmed', 'possible');


-- Count through the same student visibility gate. Match by ID, never by company name.
create or replace view public.public_companies as
select c.id, c.name, c.website, c.location, c.industry_tags, c.description, a.open_count
from public.companies c
join (
  select o.company_id, count(*) as open_count
  from public.public_opportunities p join public.opportunities o on o.id = p.id
  group by o.company_id
) a on a.company_id = c.id
where c.public_safe;

-- Retain the locked, officer-only September RPC. Let the officer record
-- possible eligibility and keep failed attempts from refreshing the last check.
create or replace function public.revise_published_opportunity(
  p_opportunity_id uuid,
  p_changed_by uuid,
  p_expected_updated_at timestamptz,
  p_action text,
  p_reason text,
  p_changes jsonb default '{}'::jsonb,
  p_source_confirmed boolean default false,
  p_public_safe_confirmed boolean default false,
  p_restore_revision_id uuid default null
)
returns uuid
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_opportunity public.opportunities%rowtype;
  v_before jsonb;
  v_after jsonb;
  v_restore jsonb;
  v_revision_id uuid;
  v_revision_number integer;
  v_allowed_keys text[] := array[
    'title', 'posting_url', 'location', 'eligibility', 'focus_area',
    'deadline', 'deadline_text', 'start_date_text', 'paid_status',
    'application_type', 'status', 'public_notes', 'audience_bucket',
    'audience_reason', 'graduate_stage', 'eligibility_evidence', 'eligibility_status', 'date_basis',
    'work_authorization', 'dedupe_key', 'family_key'
  ];
begin
  if not exists (
    select 1 from public.officers
    where user_id = p_changed_by and is_active
  ) then
    raise exception 'active officer required';
  end if;

  if p_action not in ('correction', 'unpublish', 'restore') then
    raise exception 'invalid revision action';
  end if;

  if char_length(trim(coalesce(p_reason, ''))) not between 8 and 500 then
    raise exception 'a correction reason between 8 and 500 characters is required';
  end if;

  select * into v_opportunity
  from public.opportunities
  where id = p_opportunity_id
  for update;

  if v_opportunity.id is null then
    raise exception 'opportunity not found';
  end if;
  if v_opportunity.review_status <> 'approved' then
    raise exception 'only officer-approved opportunities can be revised here';
  end if;
  if v_opportunity.updated_at <> p_expected_updated_at then
    raise exception 'this record changed after the page loaded; refresh before saving';
  end if;

  v_before := to_jsonb(v_opportunity);

  if p_action = 'correction' then
    if not v_opportunity.public_safe
       or v_opportunity.status not in ('open_verified', 'open_unverified') then
      raise exception 'only a currently published opportunity can be corrected';
    end if;
    if not p_source_confirmed or not p_public_safe_confirmed then
      raise exception 'source and public-safety confirmations are required';
    end if;
    if jsonb_typeof(coalesce(p_changes, '{}'::jsonb)) <> 'object'
       or (coalesce(p_changes, '{}'::jsonb) - v_allowed_keys) <> '{}'::jsonb then
      raise exception 'changes contain a field that is not editable';
    end if;

    update public.opportunities
    set title = case when p_changes ? 'title' then trim(p_changes->>'title') else title end,
        posting_url = case when p_changes ? 'posting_url' then nullif(trim(coalesce(p_changes->>'posting_url', '')), '') else posting_url end,
        location = case when p_changes ? 'location' then nullif(trim(coalesce(p_changes->>'location', '')), '') else location end,
        eligibility = case when p_changes ? 'eligibility' then nullif(trim(coalesce(p_changes->>'eligibility', '')), '') else eligibility end,
        focus_area = case when p_changes ? 'focus_area' then nullif(trim(coalesce(p_changes->>'focus_area', '')), '') else focus_area end,
        -- Only an explicit change to a complete, controlled focus list
        -- replaces stale lanes. Free-form legacy notes cannot erase them.
        scientific_lanes = case
          when p_changes ? 'focus_area' and trim(p_changes->>'focus_area') is distinct from focus_area
            and cardinality(public.hub_lane_labels(null,p_changes->>'focus_area')) > 0
            and cardinality(public.hub_lane_labels(null,p_changes->>'focus_area'))
              = cardinality(string_to_array(p_changes->>'focus_area',';'))
          then public.hub_lane_labels(null,p_changes->>'focus_area')
          else scientific_lanes end,
        deadline = case when p_changes ? 'deadline' then nullif(trim(coalesce(p_changes->>'deadline', '')), '')::date else deadline end,
        date_basis = case
          when p_changes ? 'date_basis' then (p_changes->>'date_basis')::public.date_basis
          when p_changes ? 'deadline' and nullif(trim(p_changes->>'deadline'),'')::date is distinct from deadline
            then 'unknown'::public.date_basis
          else date_basis end,
        deadline_text = case when p_changes ? 'deadline_text' then nullif(trim(coalesce(p_changes->>'deadline_text', '')), '') else deadline_text end,
        start_date_text = case when p_changes ? 'start_date_text' then nullif(trim(coalesce(p_changes->>'start_date_text', '')), '') else start_date_text end,
        paid_status = case when p_changes ? 'paid_status' then (p_changes->>'paid_status')::public.paid_status else paid_status end,
        application_type = case when p_changes ? 'application_type' then nullif(trim(coalesce(p_changes->>'application_type', '')), '') else application_type end,
        status = case when p_changes ? 'status' then (p_changes->>'status')::public.opportunity_status else status end,
        public_notes = case when p_changes ? 'public_notes' then nullif(trim(coalesce(p_changes->>'public_notes', '')), '') else public_notes end,
        audience_bucket = case when p_changes ? 'audience_bucket' then (p_changes->>'audience_bucket')::public.audience_bucket else audience_bucket end,
        audience_reason = case when p_changes ? 'audience_reason' then nullif(trim(coalesce(p_changes->>'audience_reason', '')), '') else audience_reason end,
        graduate_stage = case when p_changes ? 'graduate_stage' then (p_changes->>'graduate_stage')::public.graduate_stage else graduate_stage end,
        eligibility_evidence = case when p_changes ? 'eligibility_evidence' then nullif(trim(coalesce(p_changes->>'eligibility_evidence', '')), '') else eligibility_evidence end,
        work_authorization = case when p_changes ? 'work_authorization' then nullif(trim(coalesce(p_changes->>'work_authorization', '')), '') else work_authorization end,
        dedupe_key = case when p_changes ? 'dedupe_key' then nullif(trim(coalesce(p_changes->>'dedupe_key', '')), '') else dedupe_key end,
        family_key = case when p_changes ? 'family_key' then nullif(trim(coalesce(p_changes->>'family_key', '')), '') else family_key end,
        eligibility_status = case when p_changes ? 'eligibility_status'
          then (p_changes->>'eligibility_status')::public.eligibility_status else eligibility_status end,
        source_check_result = case when coalesce(p_changes->>'status',status::text) = 'open_verified'
          then 'open'::public.source_check_result else 'unknown'::public.source_check_result end,
        last_checked_at = case when coalesce(p_changes->>'status',status::text) = 'open_verified'
          then now() else last_checked_at end
    where id = p_opportunity_id;
  elsif p_action = 'unpublish' then
    if not v_opportunity.public_safe
       or v_opportunity.status not in ('open_verified', 'open_unverified') then
      raise exception 'this opportunity is not currently published';
    end if;
    update public.opportunities
    set status = 'hidden', public_safe = false
    where id = p_opportunity_id;
  else
    if p_restore_revision_id is null then
      raise exception 'a revision to restore is required';
    end if;

    select before_snapshot into v_restore
    from public.opportunity_revisions
    where id = p_restore_revision_id and opportunity_id = p_opportunity_id;

    if v_restore is null then
      raise exception 'revision not found for this opportunity';
    end if;
    if (v_restore->>'public_safe')::boolean
       and (not p_source_confirmed or not p_public_safe_confirmed) then
      raise exception 'source and public-safety confirmations are required to restore publication';
    end if;

    update public.opportunities
    set title = v_restore->>'title',
        posting_url = v_restore->>'posting_url',
        location = v_restore->>'location',
        eligibility = v_restore->>'eligibility',
        focus_area = v_restore->>'focus_area',
        scientific_lanes = case when jsonb_typeof(v_restore->'scientific_lanes') = 'array'
          then array(select jsonb_array_elements_text(v_restore->'scientific_lanes')) else scientific_lanes end,
        deadline = (v_restore->>'deadline')::date,
        date_basis = coalesce((v_restore->>'date_basis')::public.date_basis, 'unknown'),
        deadline_text = v_restore->>'deadline_text',
        start_date_text = v_restore->>'start_date_text',
        paid_status = (v_restore->>'paid_status')::public.paid_status,
        application_type = v_restore->>'application_type',
        status = (v_restore->>'status')::public.opportunity_status,
        public_notes = v_restore->>'public_notes',
        audience_bucket = (v_restore->>'audience_bucket')::public.audience_bucket,
        audience_reason = v_restore->>'audience_reason',
        graduate_stage = (v_restore->>'graduate_stage')::public.graduate_stage,
        eligibility_evidence = v_restore->>'eligibility_evidence',
        work_authorization = v_restore->>'work_authorization',
        dedupe_key = v_restore->>'dedupe_key',
        family_key = v_restore->>'family_key',
        review_status = (v_restore->>'review_status')::public.review_status,
        public_safe = (v_restore->>'public_safe')::boolean,
        eligibility_status = coalesce((v_restore->>'eligibility_status')::public.eligibility_status, eligibility_status),
        source_check_result = coalesce((v_restore->>'source_check_result')::public.source_check_result, 'unknown'),
        last_checked_at = case
          when (v_restore->>'public_safe')::boolean and v_restore->>'status' = 'open_verified' then now()
          else (v_restore->>'last_checked_at')::timestamptz
        end
    where id = p_opportunity_id;
  end if;

  select * into v_opportunity
  from public.opportunities
  where id = p_opportunity_id;

  if v_opportunity.public_safe then
    if v_opportunity.status not in ('open_verified', 'open_unverified')
       or not (
         (v_opportunity.audience_bucket = 'undergraduate' and v_opportunity.graduate_stage = 'not_msc')
         or (
           v_opportunity.audience_bucket in ('graduate', 'mixed')
           and v_opportunity.graduate_stage in (
             'msc_year_1', 'msc_year_2', 'msc_any',
             'mixed_graduate', 'graduate_unspecified'
           )
         )
       )
       or v_opportunity.eligibility_status not in ('confirmed', 'possible') then
      raise exception 'the corrected record no longer satisfies the public board boundary';
    end if;
    if char_length(trim(v_opportunity.title)) not between 2 and 300 then
      raise exception 'title must be between 2 and 300 characters';
    end if;
    if v_opportunity.posting_url is not null
       and v_opportunity.posting_url !~* '^https?://' then
      raise exception 'posting URL must use http or https';
    end if;
    if char_length(trim(coalesce(v_opportunity.audience_reason, ''))) < 8 then
      raise exception 'audience evidence is required for a public record';
    end if;
  end if;

  if exists (
    select 1 from public.opportunities other
    where other.id <> v_opportunity.id
      and (
        (v_opportunity.posting_url is not null and other.posting_url = v_opportunity.posting_url)
        or (v_opportunity.dedupe_key is not null and other.dedupe_key = v_opportunity.dedupe_key)
      )
  ) then
    raise exception 'the corrected title or link duplicates another opportunity';
  end if;

  v_after := to_jsonb(v_opportunity);
  select coalesce(max(revision_number), 0) + 1
    into v_revision_number
  from public.opportunity_revisions
  where opportunity_id = p_opportunity_id;

  insert into public.opportunity_revisions (
    opportunity_id, revision_number, action, reason, changed_by,
    restored_revision_id, before_snapshot, after_snapshot
  ) values (
    p_opportunity_id, v_revision_number, p_action, trim(p_reason), p_changed_by,
    case when p_action = 'restore' then p_restore_revision_id end,
    v_before, v_after
  ) returning id into v_revision_id;

  return v_revision_id;
end;
$$;

revoke execute on function public.revise_published_opportunity(
  uuid, uuid, timestamptz, text, text, jsonb, boolean, boolean, uuid
) from public, anon, authenticated;
grant execute on function public.revise_published_opportunity(
  uuid, uuid, timestamptz, text, text, jsonb, boolean, boolean, uuid
) to service_role;
