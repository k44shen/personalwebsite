const slugs = JSON.parse(process.env.BLOG_NEW_SLUGS || '[]');
if (slugs.length && !process.env.BLOG_EMAIL_KEY) throw new Error('Missing BLOG_EMAIL_KEY');
for (const slug of slugs) {
 const response = await fetch('https://kevinshen-blog-email.pickleisfunny.chatgpt.site/notify', {method:'POST',headers:{Authorization:`Bearer ${process.env.BLOG_EMAIL_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({slug})});
 if(!response.ok) throw new Error(`Blog email failed for ${slug}: HTTP ${response.status}`);
 console.log(`Blog notification processed: ${slug}`);
}
