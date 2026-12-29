import { getPublishedPosts, postHref } from '../lib/posts';

export async function GET() {
  const posts = await getPublishedPosts();
  return Response.json(posts.map(post => ({
    href: postHref(post),
    text: [post.data.title, post.body].join('\n').normalize('NFC').toLowerCase(),
  })));
}
