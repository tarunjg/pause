-- Blog stories for the Pause Lab editor. Safe to re-run.
-- Does not create, alter, or delete pause_posts, contacts, or story_comments.

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null default '',
  dek text not null default '',
  label text not null default '',
  author text not null default 'Tarun Galagali',
  card_title text not null default '',
  body_markdown text not null default '',
  cover_image_url text,
  cover_image_alt text not null default '',
  share_image_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_on date,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists stories_status_published
  on public.stories (status, published_on desc);

alter table public.stories enable row level security;

-- No anon or authenticated policies. The site reads and writes stories with the service role,
-- which bypasses RLS. Drafts stay private.
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'stories' and policyname = 'stories_no_public_access'
  ) then
    create policy stories_no_public_access
      on public.stories
      for all
      to anon, authenticated
      using (false)
      with check (false);
  end if;
end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pause-story-images',
  'pause-story-images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Public read story images'
  ) then
    create policy "Public read story images"
      on storage.objects
      for select
      to public
      using (bucket_id = 'pause-story-images');
  end if;
end $$;

insert into public.stories (
  slug, title, dek, label, author, card_title, body_markdown,
  cover_image_url, cover_image_alt, share_image_url,
  status, published_on, published_at
) values (
  'when-$hit-hits-the-fan',
  'When $hit Hits the Fan',
  'The year I became a dad, life kept throwing curveballs. Then at 2 AM I found Jill Heinerth, a cave diver whose safety line snapped deep underwater, and what she did next.',
  'Welcome to Pause Lab',
  'Tarun Galagali',
  'Nugget Number 1: When $hit Hits the Fan',
  $story$## A year of firsts

2026 has been the most transformative year of my life, and there are a number of reasons for that. Chief among them is that I became a dad. In September, my wife and I welcomed our daughter into the world, and it has been a bundle of every emotion underneath the surface, but mostly abundant and resounding joy. It feels like I get to begin again alongside her.

![Tarun, Angeli, Gia and Rory in family astronaut costumes](/stories/when-$hit-hits-the-fan/welcome-family.jpg)

One of the most surprising things about becoming a parent was what the world outside felt like. My coworkers and my team sent me flowers, twice. My neighbors reached out and asked if they could help. A woman I had never met dropped off muffins. Just about every dad friend I have reached out to tell me they were there for me.

Meanwhile, life kept being life. We moved cities. I sold my company. Dr. Michael Platt and I got a book contract, and I had to turn around a manuscript for our publisher.

Some of it was dark. I lost my grandfather, who was my muse my whole life. The day before my daughter was born, we found out a family member needed surgery. More than once, life felt like it was moving too fast, and it was too much.

## Meeting Jill

One night on paternity leave, around 2 AM, I was holding my baby after a midnight feed and scrolling YouTube when my algorithm served me a video of Jill Heinerth. She's a cave diver with more than 7,000 dives, and the first person ever to swim into caves inside an Antarctic iceberg. She told the story of a dive where her safety line snapped, she couldn't see, and she lost her dive partner. She almost died. What got her out was simple: take one huge breath, drop the big picture, and do the next best thing. Just the next best thing.

I thought it was pretty cool, so I reached out to her.

## What happened in the cave

When Jill walked me through that dive, the details stayed with me. She was holding the safety line in one hand and her partner, a scientist who had become stuck in a narrow passage, in the other. When the line broke, the piece Jill was holding led deeper into the cave. She pulled her partner free and patched the line, then lost track of her in water so cloudy she couldn't see.

Jill told me, "When something scary happens, your mind explodes into what I call chattering monkeys." So she focused on the next most important thing. At one point she swam deeper into the cave until she reached clear water, which told her the scientist hadn't gone that way, and turned back to search on her way out. When Jill finally reached the entrance, 73 minutes after her partner, her partner was safe.

I told her story in [Forbes](https://www.forbes.com/sites/tarungalagali/2026/12/30/what-a-cave-diver-does-first-when-something-goes-wrong/), and here she is telling it herself:

{% youtube url="https://www.youtube.com/watch?v=ZQVDQr4Pq_s" /%}

{% takeaways one="Accept that it happened." two="Take a huge breath." three="Drop the big picture." four="Take it one step at a time and do the next best thing." /%}

All the work I'd been doing, first with Mandala and now with Pause and the book, got put into practice this year. That's when I realized we don't do this work when things are easy. We do it when things are hard.

Because the truth is, we don't have to pause when life is easy or life is good. We have to pause when $hit hits the fan.

## Why overwhelm hits so hard

Working on the book with Dr. Platt has helped me understand why moments like these are so hard. When we sense a threat, the [amygdala](https://pubmed.ncbi.nlm.nih.gov/10845062/), a small part of the brain involved in fear, helps trigger the body's stress response. The Yale researcher Amy Arnsten has reviewed how stress [weakens](https://pmc.ncbi.nlm.nih.gov/articles/PMC2907136/) the prefrontal cortex, the area behind your forehead that helps you plan and think before you act. Under stress, that part of the brain has a harder time doing its job, and faster, more automatic reactions gain ground. We can usually hold only a [few](https://pubmed.ncbi.nlm.nih.gov/11515286/) things in mind at once. This year I was juggling a newborn, a move, selling my company and a book manuscript, so it's no surprise my brain felt full.

{% brain /%}

I see this a lot in our trainings too. We start by asking everyone to share two words for how they're feeling, and across our sessions, "overwhelmed" is the most common word we get. People also share words like "anxious" and "exhausted," along with some positive ones. When they see their words up there with everyone else's, a lot of them seem relieved to learn they're not alone.

Then you pick up your phone. I got lucky the night YouTube showed me Jill. On other nights, you can open X and find someone predicting the end of the world, followed by political arguments. No matter how you lean, there's always another fight to watch.

- Moral, emotional language helps posts [spread](https://pubmed.ncbi.nlm.nih.gov/28652356/) (Brady et al., PNAS 2017)
- Posts about the other political side get [shared](https://pubmed.ncbi.nlm.nih.gov/34162706/) more (Rathje et al., PNAS 2021)
- Twitter's engagement algorithm [amplified](https://pubmed.ncbi.nlm.nih.gov/40070432/) hostile political posts vs. a chronological feed (Milli et al., 2025)
- Doomscrolling is linked to higher psychological [distress](https://link.springer.com/article/10.1007/s11482-022-10110-7) (Satici et al., 2023)

In the American Psychological Association's 2026 survey, [51%](https://www.apa.org/pubs/reports/stress-in-america/2026) of U.S. adults felt too emotionally drained to stay engaged with everything happening in the world. Even if you're not a parent, even if you haven't experienced grief, even if you haven't actually had to go back to work, it's all there.

## What comes next

This year brought out the most vulnerable side of me, and as someone who's always gravitated toward writing, I've been reluctant to share the harder parts out loud. So in 2027, I'm going to build in public and do exactly that. I'll share the hard parts, and I'll ask founders, leaders, athletes and cave divers how they handled life when $hit hit the fan. It's all part of the work behind the book Dr. Platt and I are writing.

I'm a dad. I'm also still a builder. I'm also still a writer.

If you want more on what it's like to be a parent, to regulate your nervous system, to be a manager, to be a son, to be stuck in the messy middle of all of it, consider subscribing.
$story$,
  '/stories/when-$hit-hits-the-fan/jill-card.jpg',
  'Jill Heinerth smiling at the camera, wearing glasses and a black Suunto beanie in front of a brick wall.',
  '/stories/when-$hit-hits-the-fan/welcome-family.jpg',
  'published',
  '2026-12-30',
  '2026-12-30T00:00:00Z'
)
on conflict (slug) do nothing;
