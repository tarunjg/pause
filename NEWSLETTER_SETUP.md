# Newsletter

Subscribers and issues live in Supabase. Email goes out through Resend from `tarun@pauselab.org`.

| Page | What it does |
| --- | --- |
| `/newsletter` | Subscribe form and past issues |
| `/newsletter/<slug>` | One issue, linked from its email. `/blog/<slug>` redirects here |
| `/blog/rss.xml` | RSS feed |
| `/admin` | Write, preview, test, schedule and send |

An issue becomes public when it is sent from `/admin`.

## Production setup

1. Run `supabase/migrations/20261228160000_newsletter.sql` in the Supabase SQL editor. It is safe to re-run and changes no existing rows.
2. In Supabase Storage, create a public bucket named `pause-newsletter-images`.
3. In Vercel, set every variable in `.env.example`, then redeploy. `SUPABASE_SERVICE_KEY` must be the `service_role` key.

Without `CRON_SECRET`, scheduled issues are never sent.

## Work on it locally

```bash
npm run dev:mock              # the whole site with sample issues
npm run dev:mock -- --empty   # nothing published yet
npm run dev:mock -- --db-down # the database is unreachable
npm test
```

Both use in-memory stand-ins for Supabase and Resend, so nothing real is read, changed or emailed. The mock site is at http://localhost:4173, with email previews at `/__email` and `/__email/welcome`. Its admin password is `local-admin-secret`.
