-- Builder profiles, one per signed-in user. Public read; all writes go through server routes (service role).
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text not null unique
    check (handle ~ '^[a-z0-9_]{3,20}$')
    check (handle not in ('admin','api','auth','b','p','c','new','feed','settings','sign-in','welcome','tools','news','about','pricing','guidelines','bohemo','support','help')),
  display_name text not null check (char_length(display_name) between 1 and 60),
  headline text check (headline is null or char_length(headline) <= 120),
  country text not null check (char_length(country) between 1 and 60),
  city text check (city is null or char_length(city) <= 60),
  building text check (building is null or char_length(building) <= 280),
  avatar_url text check (avatar_url is null or (avatar_url ~* '^https://' and char_length(avatar_url) <= 1000)),
  website_url text check (website_url is null or (website_url ~* '^https://' and char_length(website_url) <= 500)),
  linkedin_url text check (linkedin_url is null or (linkedin_url ~* '^https://' and char_length(linkedin_url) <= 500)),
  x_url text check (x_url is null or (x_url ~* '^https://' and char_length(x_url) <= 500)),
  github_url text check (github_url is null or (github_url ~* '^https://' and char_length(github_url) <= 500)),
  is_founding boolean not null default false,
  verification_status text not null default 'none' check (verification_status in ('none','requested','verified','rejected')),
  verification_link text check (verification_link is null or (verification_link ~* '^https://' and char_length(verification_link) <= 500)),
  verified_at timestamptz,
  signup_ip_hash text, -- sha-256 of the sign-up IP, only used for the new-account rate limit
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_created_at_idx on public.profiles (created_at desc);
create index if not exists profiles_signup_ip_idx on public.profiles (signup_ip_hash, created_at desc);

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
-- Public columns only (signup_ip_hash and verification_link stay private).
grant select (id, handle, display_name, headline, country, city, building, avatar_url, website_url,
  linkedin_url, x_url, github_url, is_founding, verification_status, verified_at, created_at)
  on public.profiles to anon, authenticated;
create policy profiles_public_read on public.profiles for select to anon, authenticated using (true);
