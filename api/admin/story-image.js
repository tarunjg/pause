import { readFileSync } from 'fs';
import formidable from 'formidable';
import { supabase } from '../_lib/supabase.js';
import { isAuthenticated } from '../_lib/auth.js';

export const config = { api: { bodyParser: false } };

const BUCKET = 'pause-story-images';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });
  if (!isAuthenticated(req)) return res.status(401).json({ message: 'Unauthorized' });

  const form = formidable({ maxFileSize: 10 * 1024 * 1024 });
  let files;
  try {
    [, files] = await form.parse(req);
  } catch (err) {
    return res.status(400).json({ message: 'Failed to parse upload: ' + err.message });
  }

  const file = files.image?.[0];
  if (!file) return res.status(400).json({ message: 'No image file provided' });

  const ext = (file.originalFilename?.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const storagePath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const fileBuffer = readFileSync(file.filepath);

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, fileBuffer, {
      contentType: file.mimetype || 'image/jpeg',
      upsert: false,
    });

  if (uploadError) {
    console.error('Story image upload failed:', uploadError);
    return res.status(500).json({ message: 'Failed to upload image: ' + uploadError.message });
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  return res.status(201).json({ url: data.publicUrl });
}
