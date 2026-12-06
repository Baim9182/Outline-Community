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
