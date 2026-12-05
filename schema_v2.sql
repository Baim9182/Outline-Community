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
