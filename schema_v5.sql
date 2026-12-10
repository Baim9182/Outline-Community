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
