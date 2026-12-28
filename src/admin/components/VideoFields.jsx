import { useState } from 'react';
import ImageUploader from './ImageUploader';
import { VIDEO_HELP, parseVideo } from '../../../api/_lib/video';

export const NO_VIDEO = { url: '', caption: '', poster: '' };

export default function VideoFields({ video, onChange }) {
  const [open, setOpen] = useState(false);
  const [pickingPoster, setPickingPoster] = useState(false);
  const set = (field) => (value) => onChange({ ...video, [field]: value });
  const parsed = parseVideo(video.url);
  const invalid = Boolean(video.url.trim()) && !parsed;

  if (!open && !video.url && !video.caption && !video.poster) {
    return (
      <button type="button" onClick={() => setOpen(true)} style={styles.add}>+ Add a video</button>
    );
  }

  return (
    <fieldset style={styles.box}>
      <legend style={styles.srOnly}>Video</legend>
      <div style={styles.top}>
        <span style={styles.heading}>Video</span>
        <button type="button" onClick={() => { onChange(NO_VIDEO); setOpen(false); }} style={styles.linkBtn}>Remove</button>
      </div>

      <label style={styles.label}>
        Link
        <input
          type="url"
          value={video.url}
          onChange={e => set('url')(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=…"
          aria-invalid={invalid}
          aria-describedby="video-hint"
          style={{ ...styles.input, ...(invalid ? styles.inputInvalid : {}) }}
        />
      </label>
      <p id="video-hint" role="status" style={{ ...styles.hint, ...(invalid ? styles.error : {}) }}>
        {parsed
          ? `${parsed.provider === 'File' ? 'Video file' : `${parsed.provider} video`} found. It plays on the issue page, and the email links to it.`
          : `${invalid ? 'That link won’t play. ' : ''}${VIDEO_HELP}`}
      </p>

      <label style={styles.label}>
        Caption (optional)
        <input
          type="text"
          value={video.caption}
          onChange={e => set('caption')(e.target.value)}
          maxLength={300}
          style={styles.input}
        />
      </label>

      <div style={styles.posterRow}>
        {video.poster && <img src={video.poster} alt="" style={styles.thumb} />}
        <span style={styles.posterText}>
          {video.poster ? 'Thumbnail set' : 'The cover image is used as the thumbnail.'}
        </span>
        <button type="button" onClick={() => setPickingPoster(true)} style={styles.linkBtn}>
          {video.poster ? 'Change' : 'Choose another'}
        </button>
        {video.poster && <button type="button" onClick={() => set('poster')('')} style={styles.linkBtn}>Remove</button>}
      </div>

      {pickingPoster && (
        <ImageUploader
          title="Choose Video Thumbnail"
          onSelect={(url) => { set('poster')(url); setPickingPoster(false); }}
          onClose={() => setPickingPoster(false)}
        />
      )}
    </fieldset>
  );
}

const styles = {
  add: {
    display: 'block', width: '100%', marginBottom: 16, padding: '12px 16px', textAlign: 'left',
    background: 'transparent', color: '#a89d91', border: '1px dashed #3a342e', borderRadius: 8,
    fontSize: 13, cursor: 'pointer',
  },
  box: {
    margin: '0 0 16px', padding: 16, minWidth: 0, background: '#1a1816',
    border: '1px solid #2a2520', borderRadius: 8,
  },
  srOnly: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' },
  top: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  heading: { color: '#fff', fontSize: 14, fontWeight: 500 },
  label: { display: 'block', color: '#a89d91', fontSize: 13 },
  input: {
    display: 'block', width: '100%', marginTop: 6, padding: '10px 12px', fontSize: 15,
    border: '1px solid #2a2520', borderRadius: 6, background: '#141210', color: '#fff', boxSizing: 'border-box',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  inputInvalid: { borderColor: '#ca7d7d' },
  hint: { margin: '6px 0 14px', color: '#a89d91', fontSize: 12, lineHeight: 1.5 },
  error: { color: '#ca7d7d' },
  posterRow: { display: 'flex', alignItems: 'center', gap: 12, marginTop: 14, flexWrap: 'wrap' },
  thumb: { width: 60, height: 40, objectFit: 'cover', borderRadius: 4 },
  posterText: { flex: 1, color: '#a89d91', fontSize: 13 },
  linkBtn: {
    padding: 0, background: 'transparent', border: 'none', color: '#d0764f', fontSize: 12,
    cursor: 'pointer', textDecoration: 'underline',
  },
};
