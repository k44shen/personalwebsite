import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstPostImage } from '../src/utils/blogPreview.mjs';
test('selects the first image from Markdown or GitHub HTML in content order', () => {
 assert.equal(firstPostImage({title:'Test',body:'<img src="https://example.com/one.jpg" />\n![two](https://example.com/two.jpg)'}).src,'https://example.com/one.jpg');
 assert.equal(firstPostImage({title:'Test',body:'![one](https://example.com/one.jpg)\n<img src="https://example.com/two.jpg" />'}).src,'https://example.com/one.jpg');
});
test('uses video poster and allows posts without images', () => {
 assert.deepEqual(firstPostImage({title:'Video',poster:'poster.png'}),{asset:'projects/poster.png',alt:'Video'});
 assert.equal(firstPostImage({title:'Text',body:'no photo'}),null);
 assert.equal(firstPostImage({title:'Bad',body:'<img src="javascript:alert(1)" />'}),null);
});
