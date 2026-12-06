create table profiles(id uuid primary key references auth.users on delete cascade,username text unique not null,bio text default '',role text not null default 'user',created_at timestamptz default now());
create table messages(id bigserial primary key,user_id uuid references profiles(id) on delete cascade,body text not null check(length(body)<=500),created_at timestamptz default now());
create table posts(id bigserial primary key,user_id uuid references profiles(id) on delete cascade,body text check(length(body)<=500),img text,created_at timestamptz default now());
create table shares(id bigserial primary key,user_id uuid references profiles(id) on delete cascade,kind text not null,title text not null,url text,body text,created_at timestamptz default now());
create table suggestions(id bigserial primary key,user_id uuid,body text not null,created_at timestamptz default now());
create table settings(id int primary key,maintenance boolean default false,message text default 'Lagi dirapihin bentar ya, balik lagi nanti.');
insert into settings(id) values(1);
create function is_staff() returns boolean language sql security definer as $$select exists(select 1 from profiles where id=auth.uid() and role in('founder','developer','admin'))$$;
create function my_role() returns text language sql security definer as $$select role from profiles where id=auth.uid()$$;
create function new_user() returns trigger language plpgsql security definer as $$begin insert into profiles(id,username) values(new.id,lower(new.raw_user_meta_data->>'username'));return new;end$$;
create trigger on_signup after insert on auth.users for each row execute function new_user();
alter table profiles enable row level security;alter table messages enable row level security;alter table posts enable row level security;alter table shares enable row level security;alter table suggestions enable row level security;alter table settings enable row level security;
create policy p_r on profiles for select using(true);
create policy p_u on profiles for update using(auth.uid()=id) with check(auth.uid()=id and role=my_role());
create policy p_a on profiles for update using(is_staff()) with check(role<>'founder' or my_role()='founder');
create policy m_r on messages for select using(true);create policy m_i on messages for insert with check(auth.uid()=user_id);create policy m_d on messages for delete using(auth.uid()=user_id or is_staff());
create policy o_r on posts for select using(true);create policy o_i on posts for insert with check(auth.uid()=user_id);create policy o_d on posts for delete using(auth.uid()=user_id or is_staff());
create policy s_r on shares for select using(true);create policy s_i on shares for insert with check(auth.uid()=user_id);create policy s_d on shares for delete using(auth.uid()=user_id or is_staff());
create policy g_i on suggestions for insert with check(true);create policy g_r on suggestions for select using(is_staff());
create policy t_r on settings for select using(true);create policy t_u on settings for update using(is_staff());
alter publication supabase_realtime add table messages,posts;
insert into storage.buckets(id,name,public) values('files','files',true);
create policy f_r on storage.objects for select using(bucket_id='files');
create policy f_i on storage.objects for insert with check(bucket_id='files' and auth.uid() is not null);
-- JADIKAN FOUNDER: daftar dulu lewat web dengan username kamu, lalu jalankan:
-- update profiles set role='founder' where username='wthf_b6';
-- JALANKAN SETELAH schema.sql
alter table profiles add column display_name text,add column banned boolean default false,add column ban_reason text,add column is_primary boolean default false,add column last_seen timestamptz;
update profiles set display_name=username where display_name is null;
alter table settings add column site_name text default 'OUTLINE',add column accent text default '#e9b54f',add column announce text default '',add column flags jsonb default '{}';
create table visits(uid text,day date,user_id uuid,last_seen timestamptz default now(),primary key(uid,day));
create table user_devices(user_id uuid primary key references profiles(id) on delete cascade,dev jsonb,updated timestamptz default now());
alter table visits enable row level security;alter table user_devices enable row level security;
drop policy p_u on profiles;drop policy p_a on profiles;
revoke update on profiles from anon,authenticated;grant update(bio,display_name) on profiles to authenticated;
create policy p_u on profiles for update using(auth.uid()=id);
create function is_banned() returns boolean language sql security definer as $$select coalesce((select banned from profiles where id=auth.uid()),false)$$;
drop policy m_i on messages;drop policy o_i on posts;drop policy s_i on shares;
create policy m_i on messages for insert with check(auth.uid()=user_id and not is_banned());
create policy o_i on posts for insert with check(auth.uid()=user_id and not is_banned());
create policy s_i on shares for insert with check(auth.uid()=user_id and not is_banned());
create policy g_d on suggestions for delete using(is_staff());
create or replace function new_user() returns trigger language plpgsql security definer as $$begin insert into profiles(id,username,display_name) values(new.id,lower(new.raw_user_meta_data->>'username'),left(coalesce(nullif(new.raw_user_meta_data->>'display_name',''),new.raw_user_meta_data->>'username'),24));return new;end$$;
create function ping(p_uid text,p_dev jsonb) returns void language plpgsql security definer as $$begin
if length(coalesce(p_uid,''))<8 or length(p_uid)>60 then return;end if;
insert into visits(uid,day,user_id,last_seen) values(p_uid,current_date,auth.uid(),now()) on conflict(uid,day) do update set last_seen=now(),user_id=coalesce(auth.uid(),visits.user_id);
if auth.uid() is not null then update profiles set last_seen=now() where id=auth.uid();
insert into user_devices(user_id,dev,updated) values(auth.uid(),p_dev,now()) on conflict(user_id) do update set dev=excluded.dev,updated=now();end if;end$$;
create function admin_stats() returns json language plpgsql security definer as $$declare r json;begin
if not is_staff() then raise exception 'forbidden';end if;
select json_build_object(
'accounts',(select count(*) from profiles),
'acc_online',(select count(*) from profiles where last_seen>now()-interval '2 minutes'),
'online_now',(select count(*) from visits where last_seen>now()-interval '2 minutes'),
'today',(select count(*) from visits where day=current_date),
'banned',(select count(*) from profiles where banned),
'msg_today',(select count(*) from messages where created_at>=current_date),
'posts',(select count(*) from posts),
'roles',(select coalesce(json_object_agg(role,c),'{}'::json) from (select role,count(*) c from profiles group by role) t),
'days',(select coalesce(json_agg(json_build_object('day',d::date,'n',(select count(*) from visits v where v.day=d::date)) order by d),'[]'::json) from generate_series(current_date-6,current_date,interval '1 day') d)
) into r;return r;end$$;
create function admin_users(q text) returns json language plpgsql security definer as $$begin
if not is_staff() then raise exception 'forbidden';end if;
return(select coalesce(json_agg(x),'[]'::json) from(select p.id,p.username,p.display_name,p.role,p.banned,p.ban_reason,p.is_primary,p.created_at,p.last_seen,d.dev from profiles p left join user_devices d on d.user_id=p.id where coalesce(q,'')='' or p.username ilike '%'||q||'%' or p.display_name ilike '%'||q||'%' order by p.created_at desc limit 50) x);end$$;
create function set_role(p_target uuid,p_role text) returns void language plpgsql security definer as $$declare c profiles;t profiles;begin
select * into c from profiles where id=auth.uid();select * into t from profiles where id=p_target;
if c.id is null or t.id is null or c.banned or c.role not in('founder','developer','admin') then raise exception 'Nggak punya izin';end if;
if p_role not in('user','staff','admin','developer','founder') then raise exception 'Role nggak valid';end if;
if t.is_primary then raise exception 'Founder utama nggak bisa diubah';end if;
if t.id=c.id then raise exception 'Nggak bisa ubah role sendiri';end if;
if c.role='founder' then
 if t.role='founder' and not c.is_primary then raise exception 'Cuma founder utama yang bisa nurunin founder';end if;
elsif c.role='developer' then
 if t.role in('founder','developer') or p_role in('founder','developer') then raise exception 'Nggak punya izin';end if;
else
 if t.role not in('user','staff') or p_role not in('user','staff') then raise exception 'Nggak punya izin';end if;
end if;
update profiles set role=p_role where id=p_target;end$$;
create function ban_user(p_target uuid,p_flag boolean,p_reason text) returns void language plpgsql security definer as $$declare c profiles;t profiles;begin
select * into c from profiles where id=auth.uid();select * into t from profiles where id=p_target;
if c.id is null or t.id is null or c.banned or c.role not in('founder','developer','admin') then raise exception 'Nggak punya izin';end if;
if t.is_primary or t.id=c.id then raise exception 'Target nggak valid';end if;
if t.role='founder' and not c.is_primary then raise exception 'Nggak punya izin';end if;
if c.role<>'founder' and t.role not in('user','staff') then raise exception 'Nggak punya izin';end if;
update profiles set banned=p_flag,ban_reason=case when p_flag then left(coalesce(p_reason,''),120) else null end where id=p_target;end$$;
-- JADIKAN FOUNDER UTAMA (daftar dulu lewat web, lalu jalankan):
-- update profiles set role='founder',is_primary=true where username='USERNAME_KAMU';
-- JALANKAN SETELAH schema_v2.sql
alter table messages add column room_id bigint,add column kind text not null default 'text' check(kind in('text','image','video','audio','sticker')),add column media_url text,add column once boolean not null default false,add column reply jsonb;
create table groups(id bigserial primary key,name text not null check(length(name) between 2 and 30),owner uuid references profiles(id) on delete cascade,created_at timestamptz default now());
create table group_members(group_id bigint references groups(id) on delete cascade,user_id uuid references profiles(id) on delete cascade,created_at timestamptz default now(),primary key(group_id,user_id));
create table message_views(message_id bigint references messages(id) on delete cascade,user_id uuid,primary key(message_id,user_id));
alter table messages add foreign key(room_id) references groups(id) on delete cascade;
alter table groups enable row level security;alter table group_members enable row level security;alter table message_views enable row level security;
create function is_member(g bigint) returns boolean language sql security definer as $$select exists(select 1 from group_members where group_id=g and user_id=auth.uid())$$;
create function is_owner(g bigint) returns boolean language sql security definer as $$select exists(select 1 from groups where id=g and owner=auth.uid())$$;
create policy gr_r on groups for select using(is_member(id) or is_staff());
create policy gr_d on groups for delete using(owner=auth.uid() or is_staff());
create policy gm_r on group_members for select using(is_member(group_id) or is_staff());
create policy gm_d on group_members for delete using(user_id=auth.uid() or is_owner(group_id));
drop policy m_r on messages;drop policy m_i on messages;
create policy m_r on messages for select using(room_id is null or is_member(room_id));
create policy m_i on messages for insert with check(auth.uid()=user_id and not is_banned() and (room_id is null or is_member(room_id)));
create function create_group(p_name text) returns bigint language plpgsql security definer as $$declare g bigint;begin
if auth.uid() is null or is_banned() then raise exception 'Nggak boleh';end if;
if length(trim(p_name)) not between 2 and 30 then raise exception 'Nama grup 2-30 huruf';end if;
if (select count(*) from groups where owner=auth.uid())>=5 then raise exception 'Maksimal 5 grup';end if;
insert into groups(name,owner) values(trim(p_name),auth.uid()) returning id into g;
insert into group_members(group_id,user_id) values(g,auth.uid());return g;end$$;
create function add_member(p_group bigint,p_username text) returns void language plpgsql security definer as $$declare u uuid;begin
if not exists(select 1 from groups where id=p_group and owner=auth.uid()) then raise exception 'Cuma pemilik grup';end if;
select id into u from profiles where username=lower(trim(p_username));
if u is null then raise exception 'Username nggak ketemu';end if;
if (select count(*) from group_members where group_id=p_group)>=50 then raise exception 'Grup penuh (50)';end if;
insert into group_members(group_id,user_id) values(p_group,u) on conflict do nothing;end$$;
insert into storage.buckets(id,name,public) values('once','once',false);
create policy once_i on storage.objects for insert with check(bucket_id='once' and auth.uid() is not null);
-- JALANKAN SETELAH schema_v3.sql
alter table profiles add column banner text,add column title text default 'Pelaut Baru',add column name_font text default '',add column name_fx text default '',add column badges_shown text[] default '{}';
alter table messages add column staff_only boolean not null default false;
alter table settings add column changelog text default '',add column donasi text default '',add column dev_text text default '',add column tools_off text[] default '{}';
create function is_staff_any() returns boolean language sql security definer as $$select exists(select 1 from profiles where id=auth.uid() and role in('founder','developer','admin','staff') and not coalesce(banned,false))$$;
drop policy m_r on messages;drop policy m_i on messages;
create policy m_r on messages for select using(is_member(room_id) or (room_id is null and (not staff_only or is_staff_any())));
create policy m_i on messages for insert with check(auth.uid()=user_id and not is_banned() and ((room_id is null and (not staff_only or is_staff_any())) or is_member(room_id)));
grant update(banner,title,name_font,name_fx,badges_shown) on profiles to authenticated;
create function title_min(t text) returns int language sql immutable as $$select case t when 'Pelaut Baru' then 0 when 'Awak Kapal' then 3 when 'Navigator' then 7 when 'Juru Mudi' then 14 when 'Kapten' then 30 when 'Laksamana' then 60 when 'Legenda Laut' then 100 else 99999 end$$;
create function guard_profile() returns trigger language plpgsql as $$declare d int;begin
d:=floor(extract(epoch from now()-old.created_at)/86400);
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
create trigger guard_profile before update on profiles for each row execute function guard_profile();
create function user_stats(p_uid uuid) returns json language sql security definer as $$select json_build_object('msgs',(select count(*) from messages where user_id=p_uid),'posts',(select count(*) from posts where user_id=p_uid),'shares',(select count(*) from shares where user_id=p_uid))$$;

-- like, komentar, vote
create table post_likes(post_id bigint references posts(id) on delete cascade,user_id uuid references profiles(id) on delete cascade,primary key(post_id,user_id));
create table post_comments(id bigserial primary key,post_id bigint references posts(id) on delete cascade,user_id uuid references profiles(id) on delete cascade,body text not null check(length(body) between 1 and 300),created_at timestamptz default now());
alter table messages add column poll jsonb;
alter table messages drop constraint messages_kind_check;
alter table messages add constraint messages_kind_check check(kind in('text','image','video','audio','sticker','poll'));
create table poll_votes(message_id bigint references messages(id) on delete cascade,user_id uuid references profiles(id) on delete cascade,opt int not null check(opt between 0 and 5),primary key(message_id,user_id));
alter table post_likes enable row level security;alter table post_comments enable row level security;alter table poll_votes enable row level security;
create policy l_r on post_likes for select using(true);create policy l_i on post_likes for insert with check(auth.uid()=user_id and not is_banned());create policy l_d on post_likes for delete using(auth.uid()=user_id);
create policy c_r on post_comments for select using(true);create policy c_i on post_comments for insert with check(auth.uid()=user_id and not is_banned());create policy c_d on post_comments for delete using(auth.uid()=user_id or is_staff());
create policy v_r on poll_votes for select using(true);create policy v_i on poll_votes for insert with check(auth.uid()=user_id and not is_banned());create policy v_u on poll_votes for update using(auth.uid()=user_id);
