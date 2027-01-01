-- Founding-builder claims, collected before sign-in exists (coming-soon page, DMs, pinned posts).
-- Only the server (service role) reads or writes this table.
create table if not exists public.founding_claims (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  country text not null check (char_length(country) between 1 and 60),
  building text not null check (char_length(building) between 1 and 280),
  link text check (link is null or (link ~* '^https://' and char_length(link) <= 500)),
  source text check (source is null or char_length(source) <= 40),
  created_at timestamptz not null default now(),
  claimed_user_id uuid references auth.users(id) on delete set null
);

create unique index if not exists founding_claims_email_lower_key on public.founding_claims (lower(email));

alter table public.founding_claims enable row level security;
revoke all on public.founding_claims from anon, authenticated;
