// In-memory stand-ins for Supabase's REST API and Resend, on localhost ports.
// Importing api/ code after startFakes() runs the real SDKs against these, so
// tests cannot reach production data or send mail.
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';

const MAX_ROWS = 1000; // Supabase's default cap per request

const readJson = async (req) => {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : null;
};

const listen = (handler) => new Promise((resolve) => {
  const server = createServer(handler);
  server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
});

function predicate(column, expression) {
  const [, not, op, value] = /^(not\.)?(\w+)\.(.*)$/s.exec(expression);
  const test = {
    eq: (v) => String(v) === value,
    neq: (v) => String(v) !== value,
    is: (v) => value === 'null' && v == null,
    lte: (v) => v != null && v <= value,
    gte: (v) => v != null && v >= value,
    in: (v) => value.slice(1, -1).split(',').map((s) => s.replace(/^"|"$/g, '')).includes(String(v)),
  }[op];
  if (!test) throw new Error(`fake PostgREST: unsupported operator ${op}`);
  return (row) => (not ? !test(row[column]) : test(row[column]));
}

export async function startFakes() {
  const db = { contacts: [], pause_posts: [], newsletter_sends: [], pause_post_ideas: [], story_comments: [], stories: [], post_likes: [] };
  const state = { db, emails: [], batchCalls: [], failTables: new Set(), resendErrors: [], onQuery: null };

  const defaults = {
    contacts: () => ({ subscribed: true, unsubscribe_token: randomUUID(), created_at: new Date().toISOString() }),
    pause_posts: () => ({ status: 'draft', slug: null, created_at: new Date().toISOString() }),
    newsletter_sends: () => ({}),
    pause_post_ideas: () => ({ used: false }),
    story_comments: () => ({ created_at: new Date().toISOString() }),
    stories: () => ({ status: 'draft', author: 'Tarun Galagali', dek: '', label: '', card_title: '', body_markdown: '', cover_image_alt: '', created_at: new Date().toISOString(), updated_at: new Date().toISOString() }),
    post_likes: () => ({ created_at: new Date().toISOString() }),
  };
  state.add = (table, row) => {
    const full = { id: randomUUID(), ...defaults[table](), ...row };
    db[table].push(full);
    return full;
  };

  const supabase = await listen(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    const table = url.pathname.replace('/rest/v1/', '');
    const body = await readJson(req);
    let total = 0;
    const send = (status, payload) => {
      res.writeHead(status, { 'content-type': 'application/json', 'content-range': `*/${total}` });
      res.end(req.method === 'HEAD' ? undefined : JSON.stringify(payload));
    };
    state.onQuery?.(req.method, table);
    if (state.failTables.has(table) || !db[table]) {
      return send(404, { code: 'PGRST205', message: `Could not find the table 'public.${table}' in the schema cache` });
    }

    const reserved = new Set(['select', 'order', 'limit', 'offset', 'on_conflict', 'columns']);
    const filters = [...url.searchParams].filter(([k]) => !reserved.has(k)).map(([k, v]) => predicate(k, v));
    let rows = db[table].filter((row) => filters.every((f) => f(row)));

    if (req.method === 'POST') {
      const input = Array.isArray(body) ? body : [body];
      const upsert = /resolution=merge/.test(req.headers.prefer || '');
      rows = [];
      for (const item of input) {
        const existing = table === 'contacts' && db.contacts.find((c) => c.email === item.email);
        const liked = table === 'post_likes' && db.post_likes.find((row) => row.slug === item.slug && row.visitor_hash === item.visitor_hash);
        if (existing && !upsert) {
          return send(409, { code: '23505', message: 'duplicate key value violates unique constraint "contacts_email_key"' });
        }
        if (liked && !upsert) {
          return send(409, { code: '23505', message: 'duplicate key value violates unique constraint "post_likes_slug_visitor_hash_key"' });
        }
        rows.push(existing ? Object.assign(existing, item) : state.add(table, item));
      }
    }
    total = rows.length;
    if (req.method === 'PATCH') rows.forEach((row) => Object.assign(row, body));
    if (req.method === 'DELETE') {
      const ids = new Set(rows.map((row) => row.id));
      db[table] = db[table].filter((row) => !ids.has(row.id));
    }

    for (const key of (url.searchParams.get('order') || '').split(',').filter(Boolean).reverse()) {
      const [column, direction] = key.split('.');
      const sign = direction === 'desc' ? -1 : 1;
      rows = [...rows].sort((a, b) => sign * String(a[column] ?? '').localeCompare(String(b[column] ?? '')));
    }
    const offset = Number(url.searchParams.get('offset') || 0);
    const limit = Math.min(Number(url.searchParams.get('limit') || MAX_ROWS), MAX_ROWS);
    if (req.method === 'GET') rows = rows.slice(offset, offset + limit);

    const columns = url.searchParams.get('select');
    if (columns && columns !== '*') {
      rows = rows.map((row) => Object.fromEntries(columns.split(',').map((c) => [c, row[c] ?? null])));
    }
    if ((req.headers.accept || '').includes('vnd.pgrst.object')) {
      return rows.length === 1
        ? send(200, rows[0])
        : send(406, { code: 'PGRST116', details: `The result contains ${rows.length} rows`, message: 'Cannot coerce the result to a single JSON object' });
    }
    return send(req.method === 'POST' ? 201 : 200, rows);
  });

  const resend = await listen(async (req, res) => {
    const body = await readJson(req);
    const send = (status, payload) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(payload));
    };
    const batch = req.url === '/emails/batch';
    if (batch) state.batchCalls.push({ key: req.headers['idempotency-key'], size: body.length });
    const failure = state.resendErrors.shift();
    if (failure) return send(failure.statusCode, failure);
    if (!batch) {
      state.emails.push(body);
      return send(200, { id: randomUUID() });
    }
    const errors = [];
    body.forEach((email, index) => {
      if (email.to[0]?.includes('@') || email.to.includes('@')) state.emails.push(email);
      else errors.push({ index, message: 'Invalid `to` field' });
    });
    return send(200, { data: body.map(() => ({ id: randomUUID() })), errors });
  });

  Object.assign(process.env, {
    SUPABASE_URL: supabase.url,
    SUPABASE_SERVICE_KEY: 'local-test-key',
    RESEND_API_KEY: 're_local_test',
    RESEND_BASE_URL: resend.url,
    ADMIN_SECRET: 'local-admin-secret',
    CRON_SECRET: 'local-cron-secret',
    SITE_URL: 'https://www.pauselab.org',
    NEWSLETTER_POSTAL_ADDRESS: '123 Placeholder Ave, Example City, ST 00000',
  });

  state.reset = () => {
    Object.values(db).forEach((rows) => { rows.length = 0; });
    state.emails.length = 0;
    state.batchCalls.length = 0;
    state.resendErrors.length = 0;
    state.failTables.clear();
    state.onQuery = null;
  };
  state.close = () => { supabase.server.close(); resend.server.close(); };
  return state;
}

/** Calls a Vercel-style handler and returns { status, headers, body }. */
export async function call(handler, { method = 'GET', query = {}, body, headers = {} } = {}) {
  const out = { status: 200, headers: {}, body: undefined };
  const res = {
    setHeader: (name, value) => { out.headers[name.toLowerCase()] = value; },
    status: (code) => { out.status = code; return res; },
    json: (value) => { out.body = value; return res; },
    send: (value) => { out.body = value; return res; },
    end: (value) => { out.body = value; return res; },
  };
  await handler({ method, query, body, headers: { 'x-forwarded-for': headers.ip || String(Math.random()), ...headers } }, res);
  return out;
}
