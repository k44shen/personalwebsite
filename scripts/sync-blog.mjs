import { writeFile } from 'node:fs/promises';

export function toPost(issue, owner) {
  if (issue.pull_request || issue.user?.login?.toLowerCase() !== owner.toLowerCase() || issue.state !== 'open' || !issue.labels?.some(label => label.name === 'blog-post')) return null;
  const body = (issue.body || '').replace(/^### Post\s*\n/, '').trim();
  if (!body || body === '_No response_') return null;
  return { slug: `post-${issue.number}`, title: issue.title, date: issue.created_at, body, issueUrl: issue.html_url, number: issue.number, media: {} };
}

export async function syncBlog({ repository, token, fetcher = fetch, output = 'src/data/blogPosts.json' }) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository || '') || !token) throw new Error('Repository and token are required.');
  const owner = repository.split('/')[0];
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
  const posts = [];
  for (let page = 1; ; page++) {
    const response = await fetcher(`https://api.github.com/repos/${repository}/issues?state=open&labels=blog-post&per_page=100&page=${page}`, { headers });
    if (!response.ok) throw new Error(`Could not load posts (${response.status}).`);
    const issues = await response.json();
    for (const issue of issues) {
      const post = toPost(issue, owner);
      if (!post) continue;
      // Resolve GitHub-uploaded video links without trusting arbitrary upload hosts.
      const urls = [...new Set(post.body.match(/https:\/\/github\.com\/user-attachments\/assets\/[a-f0-9-]+/gi) || [])];
      for (const url of urls) {
        try {
          const media = await fetcher(url, { method: 'HEAD', signal: AbortSignal.timeout(10000) });
          const type = media.headers.get('content-type')?.split(';')[0];
          if (media.ok && ['video/mp4', 'video/webm', 'video/quicktime'].includes(type)) post.media[url] = type;
        } catch { /* Keep the original link if media metadata is unavailable. */ }
      }
      posts.push(post);
    }
    if (issues.length < 100) break;
  }
  posts.sort((a, b) => b.date.localeCompare(a.date) || b.number - a.number);
  await writeFile(output, `${JSON.stringify(posts, null, 2)}\n`);
  return posts;
}

if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file:').href) {
  await syncBlog({ repository: process.env.GITHUB_REPOSITORY, token: process.env.GH_TOKEN });
}
