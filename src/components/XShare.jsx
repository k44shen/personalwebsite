import React, { useState } from 'react';
import { makeXShare, xLength, xValid } from '../utils/xShare.mjs';

export default function XShare({ post }) {
  const [text, setText] = useState(() => makeXShare(post));
  const [status, setStatus] = useState('');
  const count = xLength(text);
  const valid = xValid(text);
  async function copy() {
    try { await navigator.clipboard.writeText(text); setStatus('Copied. Ready to paste into X.'); }
    catch { setStatus('Select the text above and copy it manually.'); }
  }
  return <details className="x-share"><summary>Copy for X</summary>
    <div className="x-share-panel"><textarea aria-label={`X draft for ${post.title}`} value={text} onChange={event => { setText(event.target.value); setStatus(''); }} rows="7" />
      <div className="x-share-actions"><span className={valid ? '' : 'x-share-over'} aria-live="polite">{count}/280</span><button onClick={copy} disabled={!valid}>Copy text</button>{valid && <a href={`https://x.com/intent/post?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">Open in X</a>}</div>
      <p className="x-share-note">Includes the blog link. Photos and videos can be attached separately in X.</p><p role="status">{status}</p>
    </div>
  </details>;
}
