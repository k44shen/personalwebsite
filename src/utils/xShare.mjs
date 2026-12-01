import twitterText from 'twitter-text';
export const xLength = text => twitterText.parseTweet(text).weightedLength;
export const xValid = text => twitterText.parseTweet(text).valid;

export function plainPost(body) {
  return body
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/https:\/\/github\.com\/user-attachments\/\S+/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/^\s{0,3}(?:#{1,6}\s+|>\s*|[-*+]\s+)/gm, '')
    .replace(/[*_~`]/g, '')
    .replace(/\s+/g, ' ').trim().normalize('NFC');
}

export function makeXShare(post) {
  const url = `https://kevinshen.work/blog/${encodeURIComponent(post.slug)}/`;
  const body = plainPost(post.body || '');
  const title = plainPost(post.title || '');
  const full = body.startsWith(title) ? body : [title, body].filter(Boolean).join('\n\n');
  const suffix = `\n\n${url}`;
  if (xLength(full + suffix) <= 280) return full + suffix;
  const segments = Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(full), part => part.segment);
  let excerpt = '';
  for (const segment of segments) {
    if (xLength(excerpt + segment + '…' + suffix) > 280) break;
    excerpt += segment;
  }
  // Prefer a complete word without discarding a long unbroken word or emoji string.
  const boundary = excerpt.search(/\s+\S*$/u);
  if (boundary > excerpt.length * .75) excerpt = excerpt.slice(0, boundary);
  return excerpt.trimEnd() + '…' + suffix;
}
