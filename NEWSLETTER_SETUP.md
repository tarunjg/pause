# Newsletter

Subscribers and issues live in Supabase. Email goes out through Resend from `tarun@pauselab.org`.

| Page | What it does |
| --- | --- |
| `/newsletter` | Subscribe form and past issues |
| `/newsletter/<slug>` | One issue, linked from its email. `/blog/<slug>` redirects here, except published blog posts |
| `/blog/rss.xml` | RSS feed |
| `/admin` | Write, preview, test, schedule and send |

An issue becomes public when it is sent from `/admin`.

## Adding a video

In the composer, choose **Add a video** and paste a YouTube, Vimeo or Loom link, or an `https` link to an MP4 or WebM file. For a file in Supabase Storage, use its public URL, because signed URLs expire.

The video plays at the top of the issue page in place of the cover image. Email can't play video, so the email shows the thumbnail with a "Watch the video" link to the issue. The cover image is the thumbnail unless you choose another.

## Production setup

1. Run `supabase/migrations/20261228160000_newsletter.sql` in the Supabase SQL editor. It is safe to re-run and changes no existing rows.
2. In Supabase Storage, create a public bucket named `pause-newsletter-images`.
3. In Vercel, set every variable in `.env.example`, then redeploy. `SUPABASE_SERVICE_KEY` must be the `service_role` key.

Without `CRON_SECRET`, scheduled issues are never sent.

`NEWSLETTER_POSTAL_ADDRESS` is the postal address printed under the unsubscribe line in issue emails, including test sends. A real send to subscribers stops with an admin error if that variable is empty. Test sends may go out without it. The address stays on the server: it is not shown on the public issue page, the archive, RSS, visitor-facing API responses, or the welcome email.

## Work on it locally

```bash
npm run dev:mock              # the whole site with sample issues
npm run dev:mock -- --empty   # nothing published yet
npm run dev:mock -- --db-down # the database is unreachable
npm test
```

Both use in-memory stand-ins for Supabase and Resend, so nothing real is read, changed or emailed. The mock site is at http://localhost:4173, with email previews at `/__email`, `/__email/video` and `/__email/welcome`. Its admin password is `local-admin-secret`.
