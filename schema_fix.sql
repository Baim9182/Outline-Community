-- PERBAIKAN (aman dijalankan berulang). Jalankan di Supabase SQL Editor.
-- 1) Trigger daftar akun: sebelumnya gagal dengan "Database error saving new user"
create or replace function public.new_user() returns trigger language plpgsql security definer set search_path=public as $$begin
insert into public.profiles(id,username,display_name) values(new.id,lower(coalesce(new.raw_user_meta_data->>'username',split_part(new.email,'@',1))),left(coalesce(nullif(new.raw_user_meta_data->>'display_name',''),new.raw_user_meta_data->>'username',split_part(new.email,'@',1)),24)) on conflict do nothing;
return new;end$$;
drop trigger if exists on_signup on auth.users;
create trigger on_signup after insert on auth.users for each row execute function public.new_user();
-- 2) Cadangan: kalau profil belum terbentuk, app bikin sendiri saat login
create or replace function public.ensure_profile(p_username text,p_display text) returns void language plpgsql security definer set search_path=public as $$begin
if auth.uid() is null then return;end if;
if exists(select 1 from profiles where id=auth.uid()) then return;end if;
insert into profiles(id,username,display_name) values(auth.uid(),lower(left(regexp_replace(coalesce(p_username,'user'),'[^a-zA-Z0-9_]','','g'),16)),left(coalesce(nullif(p_display,''),p_username),24)) on conflict do nothing;end$$;
-- 3) Foto profil
alter table public.profiles add column if not exists avatar text;
grant update(avatar) on public.profiles to authenticated;
create or replace function public.guard_profile() returns trigger language plpgsql as $$declare d int;begin
d:=floor(extract(epoch from now()-old.created_at)/86400);
if new.avatar is distinct from old.avatar and new.avatar is not null and (length(new.avatar)>400 or new.avatar !~ '^https://') then raise exception 'Foto profil tidak valid';end if;
if new.banner is distinct from old.banner then
 if d<1 then raise exception 'Banner bisa dipasang setelah 24 jam daftar';end if;
 if new.banner is not null and (length(new.banner)>400 or new.banner !~ '^(g[1-6]|https://.*)$') then raise exception 'Banner tidak valid';end if;
end if;
if new.name_font is distinct from old.name_font or new.name_fx is distinct from old.name_fx then
 if d<3 then raise exception 'Gaya nama terbuka di hari ke-3';end if;
 if coalesce(new.name_font,'') not in('','sora','pirata','cinzel','bungee','caveat','orbitron') or coalesce(new.name_fx,'') not in('','gold','neon','fire','rainbow','ice') then raise exception 'Gaya nama tidak valid';end if;
end if;
if new.title is distinct from old.title and not (title_min(new.title)<=d or (new.title='Founder' and new.role='founder') or (new.title='Developer' and new.role='developer') or (new.title='Admin' and new.role='admin') or (new.title='Staff' and new.role='staff')) then raise exception 'Title belum terbuka';end if;
if cardinality(new.badges_shown)>3 then raise exception 'Maksimal 3 badge';end if;
return new;end$$;
