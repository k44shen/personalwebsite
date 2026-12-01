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

The blog index shows only each post title and first image (or the video poster for the older turret update). Titles and images open the permanent full article page. Text-only posts remain title-only.

`/feed.xml` is generated during every build. The Subscribe control exposes the RSS URL and a copy button; readers add it to their feed reader. RSS discovery metadata appears on every page. This does not collect email addresses or send email notifications.
