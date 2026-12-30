// Shell for the public pages rendered by functions. Colors and type mirror
// src/site.css, which is bundled by Vite and has no stable URL to link to.
import { escapeHtml } from './text.js';

const CSS = `
:root { --ivory:#f6f4ee; --ink:#1c1b19; --olive:#344740; --olive-deep:#24332d; --earth:#5c5852; --blue:#1b4895; --line:rgba(27,72,149,.22);
  --serif:"Instrument Serif",Georgia,"Iowan Old Style",Palatino,serif; --sans:Satoshi,Inter,system-ui,sans-serif; }
*,*::before,*::after { box-sizing:border-box; }
body { margin:0; min-height:100vh; display:flex; flex-direction:column; background:var(--ivory); color:var(--ink); font-family:var(--sans); font-size:17px; line-height:1.6; -webkit-font-smoothing:antialiased; }
a { color:inherit; }
:focus-visible { outline:2px solid var(--olive); outline-offset:3px; }
::selection { background:var(--olive); color:var(--ivory); }
.skip { position:absolute; left:16px; top:-48px; z-index:1; background:var(--olive); color:var(--ivory); padding:10px 16px; border-radius:999px; }
.skip:focus { top:12px; }
.bar,.foot { width:min(1080px,calc(100% - 48px)); margin-inline:auto; display:flex; align-items:center; justify-content:space-between; }
.bar { min-height:72px; }
.bar a,.foot a { min-height:44px; display:inline-flex; align-items:center; text-decoration:none; }
.bar a:hover,.foot a:hover { color:var(--blue); }
.logo { flex-shrink:0; margin-left:-3px; }
.logo img { display:block; width:auto; height:52px; }
.foot .logo img { height:44px; }
.back { color:var(--earth); font-size:15px; white-space:nowrap; }
main { flex:1; width:min(680px,calc(100% - 48px)); margin-inline:auto; padding:56px 0 96px; }
h1 { margin:0; font-family:var(--serif); font-weight:400; font-size:clamp(2.5rem,7vw,3.9rem); line-height:1.06; letter-spacing:-.02em; color:var(--olive); text-wrap:balance; overflow-wrap:break-word; }
.meta { margin:0 0 18px; color:var(--earth); font-size:15px; }
.cover { display:block; width:100%; height:auto; margin:40px 0 0; border-radius:2px; }
.video { margin:40px 0 0; }
.video iframe,.video video { display:block; width:100%; border:0; border-radius:2px; }
.video iframe { aspect-ratio:16/9; background:var(--olive-deep); }
.video iframe.portrait { aspect-ratio:9/16; max-width:340px; margin-inline:auto; }
.video video { height:auto; max-height:80vh; aspect-ratio:16/9; }
.video figcaption { margin-top:14px; color:var(--earth); font-size:15px; line-height:1.55; text-wrap:pretty; overflow-wrap:break-word; }
.body { margin-top:40px; font-size:1.125rem; line-height:1.75; overflow-wrap:break-word; }
.body p { margin:0 0 1.35em; text-wrap:pretty; }
.body h2,.body h3 { font-family:var(--serif); font-weight:400; color:var(--olive); line-height:1.2; }
.body h2 { margin:1.7em 0 .5em; font-size:1.9rem; }
.body h3 { margin:1.6em 0 .4em; font-size:1.5rem; }
.body a { color:var(--blue); text-underline-offset:3px; }
.body ul,.body ol { margin:0 0 1.35em; padding-left:1.3em; }
.body li { margin-bottom:.4em; } .body li p { margin:0; }
.body blockquote { margin:2em 0; padding-left:26px; border-left:1px solid var(--blue); }
.body blockquote p { margin:0; font-family:var(--serif); font-style:italic; font-size:1.6rem; line-height:1.35; color:var(--olive); }
.body img { display:block; max-width:100%; height:auto; margin:2em 0; border-radius:2px; }
.body hr { margin:2.6em 0; border:0; border-top:1px solid var(--line); }
.comments { margin-top:48px; padding-top:28px; border-top:1px solid var(--line); }
.comments h2 { margin:0 0 16px; font-family:var(--serif); font-weight:400; font-size:2rem; color:var(--olive); }
.comments ol { list-style:none; margin:0 0 24px; padding:0; }
.comments li { padding:16px 0; border-top:1px solid var(--line); }
.comments .meta { margin:0; }
.comments .body-text { margin:6px 0 0; white-space:pre-wrap; }
.comments form { display:grid; gap:12px; }
.comments label { display:grid; gap:6px; }
.comments textarea { width:100%; min-height:120px; padding:12px 14px; border:1px solid rgba(27,72,149,.5); border-radius:2px; font:inherit; }
.comments .trap { position:absolute; left:-10000px; width:1px; height:1px; overflow:hidden; }
.cta { margin-top:72px; padding-top:40px; border-top:1px solid var(--line); }
.cta h2 { margin:0; font-family:var(--serif); font-weight:400; font-size:2rem; line-height:1.15; color:var(--olive); }
.cta p { margin:10px 0 0; color:var(--earth); }
.row { display:grid; gap:12px; margin-top:24px; justify-items:start; } .row label { width:100%; }
input { width:100%; min-height:50px; padding:12px 16px; border:1px solid rgba(27,72,149,.5); border-radius:2px; background:#fff; color:var(--ink); font:inherit; font-size:16px; }
input::placeholder { color:#757068; }
input[aria-invalid="true"] { border-color:#a2352b; }
.btn { display:inline-flex; align-items:center; justify-content:center; min-height:50px; padding:0 26px; border:0; border-radius:999px; background:var(--olive); color:var(--ivory); font:inherit; font-size:15px; font-weight:500; text-decoration:none; cursor:pointer; }
.btn:hover { background:var(--olive-deep); } .btn:disabled { opacity:.65; cursor:default; }
.cta .status { min-height:1.6em; margin-top:12px; font-size:15px; }
.cta .status.error { color:#a2352b; }
.cta .status.done { font-family:var(--serif); font-size:1.5rem; line-height:1.3; color:var(--olive); }
.sr { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; }
.foot { flex-wrap:wrap; gap:8px 28px; padding:28px 0 40px; border-top:1px solid var(--line); color:var(--earth); font-size:14px; }
.note { max-width:34rem; } .note .btn { margin-top:28px; } .note p { margin:18px 0 0; }
@media (max-width:359px) { .bar .logo img { height:44px; } }
@media (min-width:800px) { .bar .logo img { height:56px; } }
@media (min-width:640px) { main { padding:88px 0 128px; } .row { grid-template-columns:1fr 1.4fr auto; } }
`;

const LOGO = '<a class="logo" href="/"><img src="/brand/pause-lab-horizontal-light-720.png" alt="Pause Lab" width="720" height="174"></a>';

export function page({ title, head = '', nav = '<a class="back" href="/newsletter">All stories</a>', main, script = '' }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="theme-color" content="#f6f4ee">
  <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
  <link rel="icon" type="image/png" sizes="32x32" href="/brand/pause-lab-favicon-32.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/brand/pause-lab-favicon-192.png">
  <link rel="icon" type="image/png" sizes="512x512" href="/brand/pause-lab-favicon-512.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preconnect" href="https://api.fontshare.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500&display=swap" rel="stylesheet">
  <link href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500&display=swap" rel="stylesheet">
  ${head}
  <style>${CSS}</style>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="bar">
    ${LOGO}
    ${nav}
  </header>
  <main id="main">${main}</main>
  <footer class="foot">
    <a class="logo" href="/"><img src="/brand/pause-lab-horizontal-light-720.png" alt="Pause Lab" width="720" height="174"></a>
    <a href="mailto:hello@pauselab.org">hello@pauselab.org</a>
    <a href="/newsletter">Nuggets of Wisdom</a>
    <span>© ${new Date().getFullYear()} Pause LLC</span>
  </footer>
  ${script}
</body>
</html>`;
}

export function notePage({ title, message, action = '' }) {
  return page({
    title: `${title} — Pause Lab`,
    head: '<meta name="robots" content="noindex">',
    main: `<div class="note"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(message)}</p>${action}</div>`,
  });
}
