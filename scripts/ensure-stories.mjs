// Runs on Vercel builds, where the existing Supabase env is available.
// Local builds skip this. The script never prints secret values.
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.log('Stories migration skipped: Supabase env is not set.');
  process.exit(0);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });
const sql = readFileSync(new URL('../supabase/migrations/20261230234500_stories.sql', import.meta.url), 'utf8');

async function tableReady() {
  const probe = await supabase.from('stories').select('id').limit(1);
  return !probe.error;
}

async function runSql() {
  const names = Object.keys(process.env).filter((name) => /SUPABASE|POSTGRES|DATABASE|^PG/i.test(name)).sort();
  console.log(`Database env names: ${names.join(', ') || 'none'}`);

  const endpoints = [
    `${url}/pg/query`,
    `${url}/postgres/v1/query`,
    'https://api.supabase.com/v1/projects/lwxbrztbuivcrzpdqrkq/database/query',
  ];
  for (const endpoint of endpoints) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: sql }),
    });
    const text = await response.text();
    console.log(`Stories SQL ${new URL(endpoint).pathname}: ${response.status}`);
    if (response.ok) return true;
    console.log(text.slice(0, 180));
  }

  const dbUrl = process.env.SUPABASE_DB_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL;
  if (!dbUrl) {
    console.log('No Postgres connection string is set.');
    return false;
  }
  const { default: pg } = await import('pg');
  const client = new pg.Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
  await client.connect();
  await client.query(sql);
  await client.end();
  return true;
}

if (!(await tableReady())) {
  const ran = await runSql();
  if (!ran || !(await tableReady())) {
    console.error('Stories table is still missing after the migration attempt.');
    process.exit(1);
  }
}

const existing = await supabase.from('stories').select('id').eq('slug', 'when-$hit-hits-the-fan').limit(1);
if (existing.error) {
  console.error('Could not read the first story.');
  process.exit(1);
}
if (!existing.data?.length) {
  console.error('The first story row is missing.');
  process.exit(1);
}

const bucket = await supabase.storage.getBucket('pause-story-images');
if (bucket.error) {
  const created = await supabase.storage.createBucket('pause-story-images', { public: true, fileSizeLimit: 10485760 });
  if (created.error && !/already exists/i.test(created.error.message || '')) {
    console.error('Story image bucket could not be created.');
    process.exit(1);
  }
}

console.log('Stories table is ready.');
