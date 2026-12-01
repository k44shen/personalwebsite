export function firstPostImage(post) {
  const body = post.body || '';
  const match = /!\[([^\]]*)\]\(<?([^\s)>]+)>?(?:\s+"[^"]*")?\)|<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/i.exec(body);
  if (match) {
    const src = (match[2] || match[3]).replace(/&amp;/g, '&');
    if (/^https?:\/\//i.test(src)) return { src, alt: match[1] || post.title };
  }
  return post.poster ? { asset: `projects/${post.poster}`, alt: post.title } : null;
}

export function postExcerpt(post) {
  const text = (post.summary || post.body || '').replace(/<[^>]*>/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim();
  if (text.length <= 190) return text;
  const cut = text.slice(0, 190).replace(/\s+\S*$/, '');
  return cut + '…';
}
