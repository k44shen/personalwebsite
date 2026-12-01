import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { buildUpdates } from '../src/data/buildUpdates.mjs';
const posts = JSON.parse(await readFile('src/data/blogPosts.json', 'utf8'));
import { projects } from '../src/data/site.mjs';

const html = await readFile('dist/index.html', 'utf8');
const pages = [
  { path: 'projects', title: 'Projects' },
  { path: 'experience', title: 'Experience' },
  { path: 'build-log', title: 'Blog' },
  { path: 'blog', title: 'Blog' },
  { path: 'blog/write', title: 'Write a post' },
  ...[...posts, ...buildUpdates].map(post => ({ path: `blog/${post.slug}`, title: post.title })),
  ...projects.map(project => ({ path: `projects/${project.slug}`, title: project.name })),
];
for (const page of pages) {
  const relative = '../'.repeat(page.path.split('/').length);
  const document = html.replaceAll('./assets/', `${relative}assets/`).replace(/<title>.*?<\/title>/, `<title>${page.title} · Kevin Shen</title>`);
  await mkdir(`dist/${page.path}`, { recursive: true });
  await writeFile(`dist/${page.path}/index.html`, document);
}

// A static subscription feed updates with every blog deployment.
const xml = value => String(value).replace(/[<>&"']/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char]);
const feedPosts = [...posts, ...buildUpdates].sort((a,b) => b.date.localeCompare(a.date));
const items = feedPosts.map(post => {
  const url = `https://kevinshen.work/blog/${encodeURIComponent(post.slug)}/`;
  const description = (post.body || [post.summary, ...post.paragraphs].join('\n\n')).replace(/<[^>]*>/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').slice(0, 500);
  const date = new Date(post.date.length === 10 ? `${post.date}T12:00:00Z` : post.date).toUTCString();
  return `<item><title>${xml(post.title)}</title><link>${xml(url)}</link><guid isPermaLink="true">${xml(url)}</guid><pubDate>${date}</pubDate><description>${xml(description)}</description></item>`;
}).join('\n');
await writeFile('dist/feed.xml', `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Kevin Shen’s blog</title><link>https://kevinshen.work/blog/</link><description>Things I’m building, learning, and thinking about.</description><language>en-ca</language><atom:link href="https://kevinshen.work/feed.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>`);
