-- Public post likes. Safe to re-run. Does not drop or rewrite existing rows.
-- Same access pattern as story_comments: RLS on, no policies, service role only.
create table if not exists post_likes (
  id uuid default gen_random_uuid() primary key,
  slug text not null,
  visitor_hash text not null,
  created_at timestamptz not null default now(),
  unique (slug, visitor_hash)
);

create index if not exists post_likes_slug
  on post_likes (slug);

create index if not exists post_likes_visitor_created
  on post_likes (visitor_hash, created_at);

alter table post_likes enable row level security;

notify pgrst, 'reload schema';
