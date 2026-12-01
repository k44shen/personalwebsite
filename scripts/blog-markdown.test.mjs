import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
const render = body => renderToStaticMarkup(React.createElement(Markdown, { rehypePlugins: [rehypeRaw, rehypeSanitize] }, body));
test('GitHub HTML image uploads render as images', () => {
  const html = render('<img width="1122" height="1402" alt="traded" src="https://github.com/user-attachments/assets/16ba8ee4-97d8-4c0d-92ea-1b2ff5ee077c" />');
  assert.match(html, /<img[^>]+src="https:\/\/github.com\/user-attachments\/assets\//);
  assert.doesNotMatch(html, /&lt;img/);
});
test('scripts, handlers and javascript URLs are stripped', () => {
  const html = render('<script>alert(1)</script><img src="https://example.com/photo.jpg" onerror="alert(1)"><a href="javascript:alert(1)">link</a>');
  assert.doesNotMatch(html, /<script|onerror|javascript:/);
  assert.match(html, /photo.jpg/);
});
test('ordinary Markdown photos and text still render', () => {
  assert.match(render('hello **world**\n\n![photo](https://example.com/photo.jpg)'), /<strong>world<\/strong>/);
  assert.match(render('![photo](https://example.com/photo.jpg)'), /<img/);
});
