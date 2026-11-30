import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { syncBlog, toPost } from './sync-blog.mjs';
const issue = { number: 7, title: 'A new build', body: '### Post\n\nHello **world**.', created_at: '2026-11-30T18:00:00Z', html_url: 'https://github.com/k44shen/personalwebsite/issues/7', state: 'open', user: { login: 'k44shen' }, labels: [{ name: 'blog-post' }] };
test('only open owner-authored labeled issues can publish', () => {
  assert.equal(toPost(issue, 'k44shen').body, 'Hello **world**.');
  for (const change of [{ user: { login: 'visitor' } }, { state: 'closed' }, { labels: [] }, { pull_request: {} }, { body: '' }]) assert.equal(toPost({ ...issue, ...change }, 'k44shen'), null);
});
test('edits update the same permalink; closing removes a post', () => {
  assert.equal(toPost({ ...issue, title: 'Edited', body: '### Post\n\nUpdated.' }, 'k44shen').slug, 'post-7');
  assert.equal(toPost({ ...issue, state: 'closed' }, 'k44shen'), null);
});
test('sync paginates, filters visitors, and records video attachment types', async () => {
  const output = join(await mkdtemp(join(tmpdir(), 'blog-test-')), 'posts.json');
  const url = 'https://github.com/user-attachments/assets/1234-abcd';
  const posts = await syncBlog({ repository: 'k44shen/personalwebsite', token: 'test-only', output, fetcher: async (request, options) => {
    if (options.method === 'HEAD') { assert.equal(request, url); return new Response(null, { headers: { 'content-type': 'video/mp4' } }); }
    return Response.json([{ ...issue, body: `### Post\n\n${url}` }, { ...issue, user: { login: 'visitor' } }]);
  } });
  assert.equal(posts.length, 1);
  assert.equal(JSON.parse(await readFile(output, 'utf8'))[0].media[url], 'video/mp4');
});
test('a failed API request preserves the existing feed', async () => {
  const output = join(await mkdtemp(join(tmpdir(), 'blog-test-')), 'posts.json');
  await writeFile(output, 'existing');
  await assert.rejects(syncBlog({ repository: 'k44shen/personalwebsite', token: 'test-only', output, fetcher: async () => new Response(null, { status: 403 }) }));
  assert.equal(await readFile(output, 'utf8'), 'existing');
});
