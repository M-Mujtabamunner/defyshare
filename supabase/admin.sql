-- Upload history for the /admin panel. Run once in Supabase → SQL Editor. Safe to run again.
-- Every new row in shared_files is copied into file_history by a trigger, so the list of
-- what was sent survives after the file itself is deleted (3 hours). Only the file's
-- details are kept, never its contents. Only the server (service role) can read it.

create table if not exists public.file_history (
  id              uuid primary key default gen_random_uuid(),
  shared_file_id  uuid,
  room_key        text not null,
  name            text not null,
  size            bigint not null default 0,
  type            text,
  subject         text,
  uploader_name   text,
  uploader_email  text,
  uploader_id     text,
  uploaded_at     timestamptz not null default now(),
  created_at      timestamptz not null default now()
);
create index if not exists file_history_uploaded_idx on public.file_history (uploaded_at desc);
create index if not exists file_history_room_idx on public.file_history (room_key);

alter table public.file_history enable row level security;
revoke all on public.file_history from anon, authenticated;
grant select on public.file_history to service_role;

create or replace function public.log_shared_file() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into file_history (shared_file_id, room_key, name, size, type, subject, uploader_name, uploader_email, uploader_id, uploaded_at)
  values (new.id, new.room_key, new.name, new.size, new.type, new.subject, new.uploader_name, new.uploader_email, new.uploader_id, coalesce(new.created_at, now()));
  return new;
end;
$$;
revoke execute on function public.log_shared_file() from public, anon, authenticated;

drop trigger if exists shared_files_history on public.shared_files;
create trigger shared_files_history after insert on public.shared_files
  for each row execute function public.log_shared_file();

-- Files shared before this ran and not yet deleted.
insert into public.file_history (shared_file_id, room_key, name, size, type, subject, uploader_name, uploader_email, uploader_id, uploaded_at)
select f.id, f.room_key, f.name, f.size, f.type, f.subject, f.uploader_name, f.uploader_email, f.uploader_id, f.created_at
from public.shared_files f
where not exists (select 1 from public.file_history h where h.shared_file_id = f.id);

notify pgrst, 'reload schema';
