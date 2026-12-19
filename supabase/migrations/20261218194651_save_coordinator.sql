begin;

-- Keep the handover and the withdrawal of the previous quotation atomic.
-- A stale Admin tab must never demote a different speaker from the one shown.
create function public.save_coordinator(profile jsonb, previous_id uuid) returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  speaker uuid;
  target uuid := (profile->>'id')::uuid;
begin
  if not isi_private.is_admin() then
    raise insufficient_privilege;
  end if;
  select id into speaker from public.teachers where published and coordinator for update;
  if speaker is distinct from previous_id then
    raise exception 'Coordinator changed. Reload before saving.' using errcode='40001';
  end if;
  if speaker is distinct from target then
    update public.teachers set coordinator=false where id=speaker;
  end if;
  if target is null then
    insert into public.teachers(name,role,academic_title,speciality,short_name,published,coordinator)
    values(profile->>'name',profile->>'role',profile->>'academic_title',profile->>'speciality',
      profile->>'short_name',true,true) returning id into target;
  else
    update public.teachers set name=profile->>'name',role=profile->>'role',
      academic_title=profile->>'academic_title',speciality=profile->>'speciality',
      short_name=profile->>'short_name',published=true,coordinator=true where id=target;
    if not found then raise exception 'Teacher missing'; end if;
  end if;
  if speaker is distinct from target then
    update public.site_sections set published=false, speaker_id=null where key='home.faculty';
  end if;
  return target;
end
$$;
revoke all on function public.save_coordinator(jsonb,uuid) from public, anon;
grant execute on function public.save_coordinator(jsonb,uuid) to authenticated;
commit;
