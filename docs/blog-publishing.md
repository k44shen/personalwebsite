# Blog publishing

- Public feed: https://kevinshen.work/blog/
- Author entry point: https://kevinshen.work/blog/write/
- Editor: https://github.com/k44shen/personalwebsite/issues/new?template=blog-post.yml

Sign in as `k44shen`. Use the issue title for the post title; write in the Post field and drag photos/videos into it. Preview, then Submit new issue. The `blog-post` label is supplied by the form. Publishing runs through GitHub Actions and GitHub Pages.

Edit the issue to update it. Close it or remove its `blog-post` label to unpublish; reopen or restore the label to republish. Closed issues remain publicly accessible on GitHub, so unpublishing is not private deletion. Draft in private notes before submitting.

## Access boundary

Visitors can only read the website. The publishing workflow requires both the event actor and issue author to match the repository owner, and the synchronization script separately rejects all other authors. Public GitHub issues/comments do not become website comments or posts. No access token is embedded in the client.

The sync stores published content in `src/data/blogPosts.json`, with stable issue-number permalinks. Posts use Markdown plus GitHub attachment HTML, parsed and sanitized before rendering. Scripts, inline event handlers, and unsafe URL protocols are removed. GitHub attachment links identified as video are rendered as players; other links stay links. Existing local build updates remain available in project progress and are included in the blog. `/build-log/` remains a compatible feed entry point.

## Maintenance

Run `node --test scripts/sync-blog.test.mjs` and `npm run build`. The Publish blog workflow also supports manual dispatch to reconcile the feed. It calls the Pages workflow explicitly because commits made with GITHUB_TOKEN do not trigger another push workflow. The deployment checks out current `main` to include the synchronized feed.

## Reading and subscriptions

The blog index shows post titles in separate rounded cards without preview images. Titles open the permanent full article page, where the complete text and media remain available.

`/feed.xml` is generated during every build. The Subscribe control exposes the RSS URL and a copy button; readers add it to their feed reader. RSS discovery metadata appears on every page. This does not collect email addresses or send email notifications.

## Email subscriptions

Readers subscribe through the blog’s Subscribe menu and confirm their address by email. New posts send a short excerpt and article link from `blog@kevinshen.work`; each update includes an unsubscribe link. Existing posts and ordinary edits do not send notifications.

The subscription Worker is hosted separately through Sites at https://kevinshen-blog-email.pickleisfunny.chatgpt.site. Its source checkout is `services/blog-email` (a separate Sites repository). The Resend API key is stored only in Sites runtime secrets and the GitHub Actions secret `BLOG_EMAIL_KEY`. The public site contains only the backend URL.

The publishing workflow compares the previous post list with the newly synced list and notifies after deployment. Broadcast names and Resend idempotency keys prevent duplicate sends for a post. Confirmation links expire; opening a link shows a confirmation button, so mail scanners cannot subscribe people merely by following a URL.
