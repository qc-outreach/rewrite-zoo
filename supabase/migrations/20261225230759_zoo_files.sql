-- Store no contact info, file names, IP addresses, or draft text here.
create table public.zoo_uploads (
  id uuid primary key,
  ext text not null check (ext in ('pdf','png','jpg','jpeg','webp','gif','txt','md','tex')),
  bytes integer not null check (bytes between 1 and 5242880),
  digest text not null check (digest ~ '^[0-9a-f]{64}$'),
  client_tag text,
  state text not null default 'pending' check(state in ('pending','active','revoked')),
  created_at timestamptz not null default now()
);
alter table public.zoo_uploads enable row level security;
revoke all on public.zoo_uploads from public, anon, authenticated;
grant select,insert,update(state,client_tag) on public.zoo_uploads to service_role;

-- Serialize quota checks across instances. A retry can only reuse the exact same bytes.
create function public.reserve_zoo_file(file_id uuid, file_ext text, file_bytes integer, file_digest text, file_client text)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  prior public.zoo_uploads;
  daily_count bigint;
  hourly_count bigint;
  daily_bytes bigint;
  total_bytes bigint;
begin
  perform pg_catalog.pg_advisory_xact_lock(26385990);
  update public.zoo_uploads set client_tag=null where client_tag is not null and created_at<now()-interval '1 hour';
  select * into prior from public.zoo_uploads where id=file_id;
  if found then
    if (prior.state='pending' and prior.created_at<=now()-interval '24 hours') or prior.state='revoked' then return 'conflict'; end if;
    if prior.ext=file_ext and prior.digest=file_digest and prior.bytes=file_bytes then
      return 'retry';
    end if;
    return 'conflict';
  end if;
  select count(*) filter (where client_tag=file_client),count(*) filter (where recent),coalesce(sum(bytes) filter (where recent),0),coalesce(sum(bytes),0)
    into hourly_count,daily_count,daily_bytes,total_bytes
    from (select bytes,client_tag,created_at > now()-interval '24 hours' as recent
          from public.zoo_uploads where state='active' or (state='pending' and created_at>now()-interval '24 hours')) u;
  if hourly_count >= 10 or daily_count >= 40 or daily_bytes+file_bytes > 52428800 or total_bytes+file_bytes > 524288000 then
    return 'limited';
  end if;
  insert into public.zoo_uploads(id,ext,bytes,digest,client_tag) values(file_id,file_ext,file_bytes,file_digest,file_client);
  return 'new';
end;
$$;
revoke all on function public.reserve_zoo_file(uuid,text,integer,text,text) from public,anon,authenticated;
grant execute on function public.reserve_zoo_file(uuid,text,integer,text,text) to service_role;
