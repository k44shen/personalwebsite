export function firstPostImage(post) {
  const body = post.body || '';
  const match = /!\[([^\]]*)\]\(<?([^\s)>]+)>?(?:\s+"[^"]*")?\)|<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/i.exec(body);
  if (match) {
    const src = (match[2] || match[3]).replace(/&amp;/g, '&');
    if (/^https?:\/\//i.test(src)) return { src, alt: match[1] || post.title };
  }
  return post.poster ? { asset: `projects/${post.poster}`, alt: post.title } : null;
}
