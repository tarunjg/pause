-- Everything the newsletter and admin portal read or write. Safe to re-run: it only
-- creates what is missing and never drops, updates or deletes data.
-- Run in the Supabase SQL editor, or with `supabase db push`.

create table if not exists contacts (
  id uuid default gen_random_uuid() primary key,
  email text unique not null,
  first_name text,
  last_name text,
  org text,
  interests text[] default '{}',
  notes text,
  subscribed boolean default true,
  source text default 'website',
  unsubscribe_token uuid default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
-- Imports rely on this default to subscribe new contacts.
alter table contacts alter column subscribed set default true;
create index if not exists idx_contacts_subscribed on contacts(subscribed);
create unique index if not exists idx_contacts_unsubscribe_token on contacts(unsubscribe_token);

create table if not exists newsletter_sends (
  id uuid default gen_random_uuid() primary key,
  subject text not null,
  recipients int default 0,
  failed int default 0,
  sent_at timestamptz default now()
);

create table if not exists pause_posts (
  id uuid default gen_random_uuid() primary key,
  slug text unique,
  title text not null default '',
  body_html text not null default '',
  body_text text not null default '',
  cover_image_url text,
  video_url text,
  video_caption text,
  video_poster_url text,
  status text not null default 'draft',
  scheduled_at timestamptz,
  sent_at timestamptz,
  recipients_count int not null default 0,
  bounced_count int not null default 0,
  open_rate float,
  click_rate float,
  avg_read_time_seconds int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Databases set up from an older script lack these columns.
alter table pause_posts add column if not exists scheduled_at timestamptz;
alter table pause_posts add column if not exists video_url text;
alter table pause_posts add column if not exists video_caption text;
alter table pause_posts add column if not exists video_poster_url text;
create index if not exists idx_pause_posts_status on pause_posts(status);
create index if not exists idx_pause_posts_sent_at on pause_posts(sent_at desc);

create table if not exists pause_images (
  id uuid default gen_random_uuid() primary key,
  url text not null,
  filename text not null,
  size_bytes int,
  post_id uuid references pause_posts(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_pause_images_post_id on pause_images(post_id);

create table if not exists pause_post_ideas (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  theme text not null,
  source_chapter text,
  prompt text not null,
  used boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_pause_post_ideas_theme on pause_post_ideas(theme);
create index if not exists idx_pause_post_ideas_used on pause_post_ideas(used);

create table if not exists pause_style_guide (
  id uuid default gen_random_uuid() primary key,
  version int not null default 1,
  content text not null,
  insights text,
  status text not null default 'approved',
  created_at timestamptz not null default now()
);
create index if not exists idx_pause_style_guide_version on pause_style_guide(version desc);

-- The site only talks to Supabase through serverless functions using the
-- service_role key, which bypasses RLS. With no policies, the public anon key
-- cannot read subscriber emails. SUPABASE_SERVICE_KEY must be the service_role key.
alter table contacts enable row level security;
alter table newsletter_sends enable row level security;
alter table pause_posts enable row level security;
alter table pause_images enable row level security;
alter table pause_post_ideas enable row level security;
alter table pause_style_guide enable row level security;

-- Makes the new columns visible to the API right away.
notify pgrst, 'reload schema';
