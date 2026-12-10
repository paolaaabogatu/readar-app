-- Readar: ștergerea contului din aplicație (Setări cont → Șterge contul).
-- Rulează o singură dată în Supabase → SQL Editor → New query → Run.
--
-- Din aplicație nu putem șterge un utilizator cu cheia publică, așa că facem o funcție
-- care rulează cu drepturi de administrator (security definer), dar șterge DOAR contul
-- celui logat (auth.uid()). Apple cere ștergerea contului din aplicație pentru App Store.

create or replace function public.delete_user()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Nu ești logat.';
  end if;

  -- Când vom avea tabele cu date (profiles, favorite, istoric), se șterg odată cu contul
  -- prin „on delete cascade” pe coloana user_id → auth.users(id).
  delete from auth.users where id = auth.uid();
end;
$$;

-- Doar utilizatorii logați o pot apela; nimeni anonim
revoke all on function public.delete_user() from public, anon;
grant execute on function public.delete_user() to authenticated;
