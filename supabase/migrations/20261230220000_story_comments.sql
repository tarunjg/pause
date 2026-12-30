-- Public story comments. Safe to re-run. Does not drop or rewrite existing rows.
create table if not exists story_comments (
  id uuid default gen_random_uuid() primary key,
  post_slug text not null,
  first_name text not null,
  body text not null,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index if not exists story_comments_slug_created
  on story_comments (post_slug, created_at);

create index if not exists story_comments_ip_created
  on story_comments (ip_hash, created_at);

alter table story_comments enable row level security;
