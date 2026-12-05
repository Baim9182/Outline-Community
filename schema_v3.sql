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
