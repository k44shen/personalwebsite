import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeXShare, xLength, xValid, plainPost } from '../src/utils/xShare.mjs';
const post = { slug: 'post-7', title: 'Robot update', body: 'The robot is moving.' };
test('short posts retain their text and canonical link', () => {
  assert.equal(makeXShare(post), 'Robot update\n\nThe robot is moving.\n\nhttps://kevinshen.work/blog/post-7/');
});
test('long text, CJK, combining marks, and family emoji fit the free limit', () => {
  for (const body of ['hello world '.repeat(100), '你好'.repeat(200), '👨‍👩‍👧‍👦'.repeat(200), 'e\u0301'.repeat(500)]) {
    const text = makeXShare({ ...post, body });
    assert.ok(xValid(text)); assert.ok(xLength(text) <= 280); assert.ok(text.endsWith('/post-7/'));
    assert.ok(!text.includes('\uFFFD'));
  }
});
test('links use X weights and editing over the limit is invalid', () => {
  assert.equal(xLength('https://kevinshen.work/blog/a-very-long-post-title/'), 23);
  assert.equal(xValid('x'.repeat(281)), false);
});
test('strips Markdown media and keeps link labels', () => {
  assert.equal(plainPost('## Test\n![photo](https://example.com/a.jpg)\n**Hello** [robot](https://example.com)\n```js\nsecret()\n```'), 'Test Hello robot');
});
