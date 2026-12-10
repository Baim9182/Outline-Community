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
-- SOCIAL ala X (aman dijalankan berulang)
alter table posts add column if not exists media jsonb not null default '[]';
alter table posts add column if not exists preview jsonb;
alter table posts add column if not exists repost_of bigint references posts(id) on delete cascade;
alter table posts drop constraint if exists posts_media_len;
alter table posts add constraint posts_media_len check(jsonb_array_length(media)<=4);
create unique index if not exists posts_one_repost on posts(user_id,repost_of) where repost_of is not null;
create index if not exists posts_repost_idx on posts(repost_of);
create table if not exists follows(follower uuid references profiles(id) on delete cascade,following uuid references profiles(id) on delete cascade,created_at timestamptz default now(),primary key(follower,following),check(follower<>following));
create table if not exists bookmarks(post_id bigint references posts(id) on delete cascade,user_id uuid references profiles(id) on delete cascade,created_at timestamptz default now(),primary key(post_id,user_id));
alter table follows enable row level security;alter table bookmarks enable row level security;
drop policy if exists fo_r on follows;drop policy if exists fo_i on follows;drop policy if exists fo_d on follows;
create policy fo_r on follows for select using(true);
create policy fo_i on follows for insert with check(auth.uid()=follower and not is_banned());
create policy fo_d on follows for delete using(auth.uid()=follower);
drop policy if exists bm_r on bookmarks;drop policy if exists bm_i on bookmarks;drop policy if exists bm_d on bookmarks;
create policy bm_r on bookmarks for select using(auth.uid()=user_id);
create policy bm_i on bookmarks for insert with check(auth.uid()=user_id);
create policy bm_d on bookmarks for delete using(auth.uid()=user_id);
-- v6: VIP, grup ala WhatsApp, marketplace share, saran kategori, story, notifikasi admin, leaderboard (aman diulang)
alter table profiles add column if not exists online_secs int not null default 0,add column if not exists ai_count int not null default 0;
alter table settings add column if not exists links jsonb default '{}'::jsonb;
alter table suggestions add column if not exists cat text default 'saran',add column if not exists img text;
create or replace function set_role(p_target uuid,p_role text) returns void language plpgsql security definer as $$declare c profiles;t profiles;begin
select * into c from profiles where id=auth.uid();select * into t from profiles where id=p_target;
if c.id is null or t.id is null or c.banned or c.role not in('founder','developer','admin') then raise exception 'Nggak punya izin';end if;
if p_role not in('user','vip','staff','admin','developer','founder') then raise exception 'Role nggak valid';end if;
if t.is_primary then raise exception 'Founder utama nggak bisa diubah';end if;
if t.id=c.id then raise exception 'Nggak bisa ubah role sendiri';end if;
if c.role='founder' then
 if t.role='founder' and not c.is_primary then raise exception 'Cuma founder utama yang bisa nurunin founder';end if;
elsif c.role='developer' then
 if t.role in('founder','developer') or p_role in('founder','developer') then raise exception 'Nggak punya izin';end if;
else
 if t.role not in('user','vip','staff') or p_role not in('user','vip','staff') then raise exception 'Nggak punya izin';end if;
end if;
update profiles set role=p_role where id=p_target;end$$;
create or replace function guard_profile() returns trigger language plpgsql as $$declare d int;begin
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
if new.title is distinct from old.title and not (title_min(new.title)<=d or (new.title='Founder' and new.role='founder') or (new.title='Developer' and new.role='developer') or (new.title='Admin' and new.role='admin') or (new.title='Staff' and new.role='staff') or (new.title='VIP' and new.role='vip')) then raise exception 'Title belum terbuka';end if;
if cardinality(new.badges_shown)>3 then raise exception 'Maksimal 3 badge';end if;
return new;end$$;
create or replace function ping(p_uid text,p_dev jsonb) returns void language plpgsql security definer as $$begin
if length(coalesce(p_uid,''))<8 or length(p_uid)>60 then return;end if;
insert into visits(uid,day,user_id,last_seen) values(p_uid,current_date,auth.uid(),now()) on conflict(uid,day) do update set last_seen=now(),user_id=coalesce(auth.uid(),visits.user_id);
if auth.uid() is not null then
 update profiles set online_secs=online_secs+case when last_seen is not null and last_seen>now()-interval '3 minutes' then least(extract(epoch from now()-last_seen),120)::int else 0 end,last_seen=now() where id=auth.uid();
 insert into user_devices(user_id,dev,updated) values(auth.uid(),p_dev,now()) on conflict(user_id) do update set dev=excluded.dev,updated=now();end if;end$$;
create or replace function bump_ai(p_uid uuid) returns void language sql security definer as $$update profiles set ai_count=ai_count+1 where id=p_uid$$;
revoke execute on function bump_ai(uuid) from public,anon,authenticated;
create or replace function leaderboard() returns json language sql security definer as $$select json_build_object(
'online',(select coalesce(json_agg(r),'[]'::json) from(select id,username,display_name,role,online_secs as v from profiles where online_secs>0 order by online_secs desc limit 10) r),
'likes',(select coalesce(json_agg(r),'[]'::json) from(select p.id,p.username,p.display_name,p.role,count(*)::int as v from post_likes l join posts po on po.id=l.post_id join profiles p on p.id=po.user_id group by p.id order by v desc limit 10) r),
'chat',(select coalesce(json_agg(r),'[]'::json) from(select p.id,p.username,p.display_name,p.role,count(*)::int as v from messages m join profiles p on p.id=m.user_id group by p.id order by v desc limit 10) r),
'ai',(select coalesce(json_agg(r),'[]'::json) from(select id,username,display_name,role,ai_count as v from profiles where ai_count>0 order by ai_count desc limit 10) r),
'comment',(select coalesce(json_agg(r),'[]'::json) from(select p.id,p.username,p.display_name,p.role,count(*)::int as v from post_comments c join profiles p on p.id=c.user_id group by p.id order by v desc limit 10) r),
'post',(select coalesce(json_agg(r),'[]'::json) from(select p.id,p.username,p.display_name,p.role,count(*)::int as v from posts po join profiles p on p.id=po.user_id group by p.id order by v desc limit 10) r)
)$$;
-- grup ala WhatsApp
alter table group_members add column if not exists is_admin boolean not null default false;
alter table groups add column if not exists description text default '',add column if not exists admins_only boolean not null default false;
create or replace function is_group_admin(g bigint) returns boolean language sql security definer as $$select exists(select 1 from groups where id=g and owner=auth.uid()) or exists(select 1 from group_members where group_id=g and user_id=auth.uid() and is_admin)$$;
create or replace function group_admins_only(g bigint) returns boolean language sql security definer as $$select coalesce((select admins_only from groups where id=g),false)$$;
drop policy if exists m_i on messages;
create policy m_i on messages for insert with check(auth.uid()=user_id and not is_banned() and ((room_id is null and (not staff_only or is_staff_any())) or (is_member(room_id) and (not group_admins_only(room_id) or is_group_admin(room_id)))));
drop policy if exists gm_d on group_members;
create policy gm_d on group_members for delete using(user_id=auth.uid() or (is_group_admin(group_id) and user_id<>(select owner from groups where id=group_id)));
create or replace function add_member(p_group bigint,p_username text) returns void language plpgsql security definer as $$declare u uuid;begin
if not is_group_admin(p_group) then raise exception 'Cuma admin grup';end if;
select id into u from profiles where username=lower(trim(p_username));
if u is null then raise exception 'Username nggak ketemu';end if;
if (select count(*) from group_members where group_id=p_group)>=100 then raise exception 'Grup penuh (100)';end if;
insert into group_members(group_id,user_id) values(p_group,u) on conflict do nothing;end$$;
create or replace function set_group_admin(p_group bigint,p_user uuid,p_flag boolean) returns void language plpgsql security definer as $$begin
if not exists(select 1 from groups where id=p_group and owner=auth.uid()) then raise exception 'Cuma pemilik grup';end if;
update group_members set is_admin=p_flag where group_id=p_group and user_id=p_user;end$$;
create or replace function update_group(p_group bigint,p_name text,p_desc text,p_admins_only boolean) returns void language plpgsql security definer as $$begin
if not is_group_admin(p_group) then raise exception 'Cuma admin grup';end if;
if length(trim(p_name)) not between 2 and 30 then raise exception 'Nama grup 2-30 huruf';end if;
update groups set name=trim(p_name),description=left(coalesce(p_desc,''),200),admins_only=coalesce(p_admins_only,false) where id=p_group;end$$;
-- marketplace share
alter table shares add column if not exists description text default '',add column if not exists category text default '',add column if not exists version text default '',add column if not exists size bigint,add column if not exists cover text,add column if not exists dl_count int not null default 0;
create table if not exists share_ratings(share_id bigint references shares(id) on delete cascade,user_id uuid references profiles(id) on delete cascade,stars int not null check(stars between 1 and 5),primary key(share_id,user_id));
create table if not exists share_comments(id bigserial primary key,share_id bigint references shares(id) on delete cascade,user_id uuid references profiles(id) on delete cascade,body text not null check(length(body) between 1 and 300),created_at timestamptz default now());
alter table share_ratings enable row level security;alter table share_comments enable row level security;
drop policy if exists sr_r on share_ratings;drop policy if exists sr_i on share_ratings;drop policy if exists sr_u on share_ratings;
create policy sr_r on share_ratings for select using(true);create policy sr_i on share_ratings for insert with check(auth.uid()=user_id and not is_banned());create policy sr_u on share_ratings for update using(auth.uid()=user_id);
drop policy if exists sc_r on share_comments;drop policy if exists sc_i on share_comments;drop policy if exists sc_d on share_comments;
create policy sc_r on share_comments for select using(true);create policy sc_i on share_comments for insert with check(auth.uid()=user_id and not is_banned());create policy sc_d on share_comments for delete using(auth.uid()=user_id or is_staff());
create or replace function inc_share(p_id bigint) returns void language sql security definer as $$update shares set dl_count=dl_count+1 where id=p_id$$;
-- story
create table if not exists stories(id bigserial primary key,user_id uuid references profiles(id) on delete cascade,kind text not null check(kind in('image','video','text')),media_url text,body text check(length(body)<=200),bg int default 0,created_at timestamptz default now());
create table if not exists story_views(story_id bigint references stories(id) on delete cascade,user_id uuid references profiles(id) on delete cascade,primary key(story_id,user_id));
alter table stories enable row level security;alter table story_views enable row level security;
drop policy if exists st_r on stories;drop policy if exists st_i on stories;drop policy if exists st_d on stories;drop policy if exists sv_r on story_views;drop policy if exists sv_i on story_views;
create policy st_r on stories for select using(created_at>now()-interval '24 hours' or user_id=auth.uid());
create policy st_i on stories for insert with check(auth.uid()=user_id and not is_banned());
create policy st_d on stories for delete using(auth.uid()=user_id or is_staff());
create policy sv_r on story_views for select using(true);create policy sv_i on story_views for insert with check(auth.uid()=user_id);
-- notifikasi admin
create table if not exists notices(id bigserial primary key,title text not null check(length(title) between 1 and 80),body text check(length(body)<=500),level text default 'info',created_by uuid references profiles(id),created_at timestamptz default now());
alter table notices enable row level security;
drop policy if exists nt_r on notices;drop policy if exists nt_i on notices;drop policy if exists nt_d on notices;
create policy nt_r on notices for select using(true);create policy nt_i on notices for insert with check(is_staff());create policy nt_d on notices for delete using(is_staff());
do $$begin alter publication supabase_realtime add table notices;exception when others then null;end$$;
