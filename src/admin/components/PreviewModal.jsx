import { newsletterEmail } from '../../../api/_lib/emails';

export default function PreviewModal({ subject, bodyHtml, coverImage, video, firstName, onClose }) {
  const { html } = newsletterEmail({
    subject,
    bodyHtml,
    firstName,
    coverImageUrl: coverImage,
    videoUrl: video.url,
    videoCaption: video.caption,
    videoPosterUrl: video.poster,
    issueUrl: 'https://www.pauselab.org/newsletter',
    sentAt: new Date().toISOString(),
    unsubscribeUrl: '#',
  });

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.header}>
          <div>
            <span style={styles.label}>Subject:</span>
            <span style={styles.subject}>{subject || '(no subject)'}</span>
          </div>
          <button onClick={onClose} style={styles.closeBtn}>Close</button>
        </div>
        <iframe
          srcDoc={html}
          style={styles.iframe}
          title="Email Preview"
          sandbox="allow-same-origin"
        />
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, padding: 24,
  },
  modal: {
    background: '#fff', borderRadius: 12, width: '100%', maxWidth: 700,
    maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden',
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '16px 20px', borderBottom: '1px solid #e8e3dc',
  },
  label: { color: '#6d6259', fontSize: 13, marginRight: 8 },
  subject: { color: '#2a2520', fontSize: 15, fontWeight: 500 },
  closeBtn: {
    background: 'transparent', border: '1px solid #e8e3dc', padding: '6px 16px',
    borderRadius: 100, fontSize: 13, cursor: 'pointer', color: '#6d6259',
  },
  iframe: { flex: 1, border: 'none', minHeight: 500, background: '#f6f4ee' },
};
