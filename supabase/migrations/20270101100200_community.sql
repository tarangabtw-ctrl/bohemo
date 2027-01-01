-- Community: communities, posts, comments, votes, reports. Public reads only visible content;
-- every write goes through server routes with the service role.

create table if not exists public.communities (
  slug text primary key,
  name text not null,
  description text not null,
  sort_order int not null
);
insert into public.communities (slug, name, description, sort_order) values
  ('india', 'India', 'AI builders in India', 1),
  ('sea', 'Southeast Asia', 'AI builders across Southeast Asia', 2),
  ('agents', 'Agents', 'Building and running AI agents', 3),
  ('indic-ai', 'Indic AI', 'Models, data and products for Indian languages', 4),
  ('ask', 'Ask & Help', 'Questions, feedback, and asking for help', 5)
on conflict (slug) do nothing;
alter table public.communities enable row level security;
revoke all on public.communities from anon, authenticated;
grant select on public.communities to anon, authenticated;
create policy communities_public_read on public.communities for select to anon, authenticated using (true);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  community_slug text not null references public.communities(slug),
  type text not null check (type in ('shipped','ask','hiring','discussion')),
  title text not null check (char_length(title) between 3 and 140),
  body text check (body is null or char_length(body) <= 5000),
  url text check (url is null or (url ~* '^https://' and char_length(url) <= 500)),
  upvotes int not null default 0,
  comment_count int not null default 0,
  status text not null default 'pending' check (status in ('pending','visible','held','removed')),
  moderation_reason text,
  created_at timestamptz not null default now()
);
create index if not exists posts_status_created_idx on public.posts (status, created_at desc);
create index if not exists posts_community_idx on public.posts (community_slug, status, created_at desc);
create index if not exists posts_author_idx on public.posts (author_id, created_at desc);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  status text not null default 'pending' check (status in ('pending','visible','held','removed')),
  moderation_reason text,
  created_at timestamptz not null default now()
);
create index if not exists comments_post_idx on public.comments (post_id, status, created_at);
create index if not exists comments_author_idx on public.comments (author_id, created_at desc);

create table if not exists public.votes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index if not exists votes_user_idx on public.votes (user_id);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post','comment','profile')),
  target_id uuid not null,
  reason text check (reason is null or char_length(reason) <= 500),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolution text check (resolution is null or resolution in ('dismissed','removed')),
  unique (reporter_id, target_type, target_id)
);
create index if not exists reports_open_idx on public.reports (target_type, target_id) where resolved_at is null;

-- Counters kept correct by triggers (upvotes, visible comments).
create or replace function public.refresh_post_upvotes() returns trigger
language plpgsql security definer set search_path = public as $$
declare pid uuid := coalesce(new.post_id, old.post_id);
begin
  update public.posts set upvotes = (select count(*) from public.votes where post_id = pid) where id = pid;
  return null;
end $$;

create or replace function public.refresh_post_comment_count() returns trigger
language plpgsql security definer set search_path = public as $$
declare pid uuid := coalesce(new.post_id, old.post_id);
begin
  update public.posts set comment_count =
    (select count(*) from public.comments where post_id = pid and status = 'visible') where id = pid;
  return null;
end $$;

revoke execute on function public.refresh_post_upvotes() from public, anon, authenticated;
revoke execute on function public.refresh_post_comment_count() from public, anon, authenticated;

drop trigger if exists votes_refresh_upvotes on public.votes;
create trigger votes_refresh_upvotes after insert or delete on public.votes
  for each row execute function public.refresh_post_upvotes();
drop trigger if exists comments_refresh_count on public.comments;
create trigger comments_refresh_count after insert or update of status or delete on public.comments
  for each row execute function public.refresh_post_comment_count();

-- RLS: public sees visible posts and comments only. No write policies anywhere.
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.votes enable row level security;
alter table public.reports enable row level security;
revoke all on public.posts, public.comments, public.votes, public.reports from anon, authenticated;
grant select (id, author_id, community_slug, type, title, body, url, upvotes, comment_count, status, created_at)
  on public.posts to anon, authenticated;
grant select (id, post_id, author_id, parent_id, body, status, created_at) on public.comments to anon, authenticated;
grant select on public.votes to authenticated;
create policy posts_public_read on public.posts for select to anon, authenticated using (status = 'visible');
create policy comments_public_read on public.comments for select to anon, authenticated using (status = 'visible');
create policy votes_own_read on public.votes for select to authenticated using (user_id = auth.uid());

-- Feed with author details and the hot rank: upvotes / (hours + 2)^1.5.
create or replace view public.feed_posts with (security_invoker = true) as
select p.id, p.author_id, p.community_slug, p.type, p.title, p.body, p.url, p.upvotes, p.comment_count, p.created_at,
  pr.handle as author_handle, pr.display_name as author_name, pr.avatar_url as author_avatar,
  pr.verification_status as author_verification, pr.is_founding as author_is_founding,
  c.name as community_name,
  (p.upvotes + 1) / power(extract(epoch from (now() - p.created_at)) / 3600.0 + 2, 1.5) as hot_rank
from public.posts p
join public.profiles pr on pr.id = p.author_id
join public.communities c on c.slug = p.community_slug
where p.status = 'visible';
grant select on public.feed_posts to anon, authenticated;
