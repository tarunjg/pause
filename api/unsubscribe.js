import { supabase } from './_lib/supabase.js';
import { notePage } from './_lib/page.js';

const HOME = '<a class="btn" href="/">Back to Pause Lab</a>';

export default async function handler(req, res) {
  const { token } = req.query;
  const send = (status, title, message) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(status).send(notePage({ title, message, action: HOME }));
  };
  const invalid = () => send(400, 'That link didn’t work.', 'Write to hello@pauselab.org and we’ll take you off the list.');

  if (!token) return invalid();

  const { data, error } = await supabase
    .from('contacts')
    .update({ subscribed: false })
    .eq('unsubscribe_token', token)
    .select('email')
    .maybeSingle();

  // 22P02: the token is not a UUID.
  if (error && error.code !== '22P02') {
    console.error('Unsubscribe error:', error);
    return send(503, 'Something went wrong.', 'You’re still on the list. Please try again, or write to hello@pauselab.org.');
  }
  if (!data) return invalid();

  return send(200, 'You’re unsubscribed.', 'You won’t get any more newsletters from us.');
}
