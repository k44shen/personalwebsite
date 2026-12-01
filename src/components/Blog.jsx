import React from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import publishedPosts from '../data/blogPosts.json';
import { buildUpdates } from '../data/buildUpdates.mjs';
import { firstPostImage, postExcerpt } from '../utils/blogPreview.mjs';

const repository = 'https://github.com/k44shen/personalwebsite';
const editor = `${repository}/issues/new?template=blog-post.yml`;
export const blogPosts = [
  ...publishedPosts,
  ...buildUpdates.map(update => ({ ...update, body: [update.summary, ...update.paragraphs].join('\n\n'), legacy: true })),
].sort((a, b) => b.date.localeCompare(a.date));

function Post({ post, asset, link, standalone }) {
  const date = new Date(post.date.length === 10 ? `${post.date}T12:00:00` : post.date);
  return <article className="blog-post" id={post.slug}>
    <header className="post-author"><img className="post-avatar" src={asset('profile/kevin-linkedin.jpg')} alt="Kevin Shen" width="42" height="42" /><div><strong>Kevin Shen</strong><time dateTime={post.date}>{date.toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric' })}</time></div></header>
    <h2>{standalone ? post.title : <a href={link(`blog/${post.slug}/`)}>{post.title}</a>}</h2>
    <div className="post-body"><Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, rehypeSanitize]} components={{
      p: ({ children }) => <div className="post-paragraph">{children}</div>,
      img: ({ src, alt }) => <img src={src} alt={alt || 'Post photo'} loading="lazy" />,
      a: ({ href, children }) => post.media?.[href]?.startsWith('video/') || /\.(mp4|webm|mov)(\?.*)?$/i.test(href || '')
        ? <video controls playsInline preload="metadata" aria-label="Post video"><source src={href} />Your browser cannot play this video. <a href={href}>Open video</a></video>
        : <a href={href} target="_blank" rel="noreferrer">{children}</a>,
    }}>{post.body}</Markdown></div>
    {post.video && <figure className="post-media"><video controls playsInline preload="metadata" poster={asset(`projects/${post.poster}`)} aria-label={post.title}><source src={asset(`videos/${post.video}`)} type="video/mp4" /></video><figcaption>{post.caption}</figcaption></figure>}
    {post.projectSlug && <a className="post-project" href={link(`projects/${post.projectSlug}/`)}>{post.projectName}</a>}
  </article>;
}

function PostPreview({ post, asset, link }) {
  const image = firstPostImage(post);
  const date = new Date(post.date.length === 10 ? `${post.date}T12:00:00` : post.date);
  return <article className="blog-preview">
    <div className="blog-preview-copy"><h2><a href={link(`blog/${post.slug}/`)}>{post.title}</a></h2>
      <p className="blog-excerpt">{postExcerpt(post)}</p>
      <p className="blog-byline"><time dateTime={post.date}>{date.toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' })}</time> · Kevin Shen</p>
    </div>
    {image && <a className="blog-thumbnail" href={link(`blog/${post.slug}/`)} aria-label={`Read ${post.title}`}><img src={image.asset ? asset(image.asset) : image.src} alt={image.alt} loading="lazy" /></a>}
  </article>;
}

function BlogSubscribe() {
  const [email, setEmail] = React.useState('');
  const [state, setState] = React.useState('');
  const [message, setMessage] = React.useState('');
  async function subscribe(event) {
    event.preventDefault(); setState('sending'); setMessage('');
    try {
      const response = await fetch('https://kevinshen-blog-email.pickleisfunny.chatgpt.site/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website: new FormData(event.currentTarget).get('website') }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Please try again.');
      setState('sent'); setMessage('Check your inbox to confirm your subscription.');
    } catch (error) { setState('error'); setMessage(error.message || 'Please try again.'); }
  }
  return <details className="blog-subscribe"><summary>Subscribe</summary><div>
    <p>New posts, straight to your inbox.</p>
    <form onSubmit={subscribe}>
      <label htmlFor="blog-email">Email address</label>
      <input id="blog-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={event => setEmail(event.target.value)} required disabled={state === 'sending' || state === 'sent'} />
      <div className="subscribe-honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex="-1" autoComplete="off" /></label></div>
      <button type="submit" disabled={state === 'sending' || state === 'sent'}>{state === 'sending' ? 'Subscribing…' : state === 'sent' ? 'Email sent' : 'Subscribe by email'}</button>
      <p role="status" aria-live="polite">{message}</p>
    </form>
    <a href="https://kevinshen.work/feed.xml">Follow via RSS</a>
  </div></details>;
}

export default function Blog({ asset, link, slug }) {
  const post = slug ? blogPosts.find(item => item.slug === slug) : null;
  if (slug && !post) return <section className="blog"><h1 className="page-title">Post not found</h1><a href={link('blog/')}>Back to blog</a></section>;
  return <section className={`blog enter${post ? '' : ' blog-index'}`}>
    <div className="blog-heading"><div>{slug && <a className="back-link" href={link('blog/')}>Back to blog</a>}<h1 className="page-title">Blog</h1>{!slug && <p>Things I’m building, learning, and thinking about.</p>}</div>{post && <BlogSubscribe />}</div>
    <div className="blog-index-layout"><div className="blog-feed">{post ? <Post post={post} asset={asset} link={link} standalone /> : blogPosts.map(item => <PostPreview key={item.slug} post={item} asset={asset} link={link} />)}</div>
      {!post && <aside className="blog-sidebar"><img className="blog-sidebar-avatar" src={asset('profile/kevin-linkedin.jpg')} alt="Kevin Shen" width="64" height="64" /><h2>Kevin Shen</h2><p>Robotics, controls, and things I’m figuring out along the way.</p><BlogSubscribe /><a className="blog-sidebar-projects" href={link('projects/')}>Explore my projects</a></aside>}
    </div>
  </section>;
}

export function BlogEditor({ link }) {
  return <section className="blog blog-editor enter"><a className="back-link" href={link('blog/')}>Back to blog</a><h1 className="page-title">Write a post</h1><p>Sign in to GitHub as <strong>k44shen</strong>, add a title, and write your post. Drag photos or videos into the text box and use Preview to check it.</p><a className="blog-publish-link" href={editor} target="_blank" rel="noreferrer">Open post editor</a><p>Click <strong>Submit new issue</strong> to publish. Your post will appear here after the site updates, usually in about a minute.</p><div className="blog-editor-notes"><h2>Your posts</h2><p>Edit a published issue to update the post. Close it to take it off the blog; reopen it to bring it back.</p><a href={`${repository}/issues?q=is%3Aissue+author%3Ak44shen+label%3Ablog-post`} target="_blank" rel="noreferrer">Manage posts</a><p>Only your account can publish. Submitted posts and attachments are public on GitHub. Keep unfinished drafts in your own notes until you’re ready.</p></div></section>;
}
