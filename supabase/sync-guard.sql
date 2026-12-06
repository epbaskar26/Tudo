-- Tudo sync guard (December 2026). Run once in Supabase: SQL Editor > New query > paste > Run.
-- Every save must raise the rev counter by one, starting from the value the app last read.
-- An out-of-date copy of the app (an old browser tab, or an old phone build) does not send rev,
-- so the database refuses its save instead of letting it overwrite newer data.

alter table public.tudo_state add column if not exists rev bigint not null default 0;

create or replace function public.tudo_state_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.rev is null or new.rev <= old.rev then
    raise exception 'This copy of Tudo is out of date. Reload the page or update the app.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists tudo_state_guard on public.tudo_state;
create trigger tudo_state_guard before update on public.tudo_state
  for each row execute function public.tudo_state_guard();
