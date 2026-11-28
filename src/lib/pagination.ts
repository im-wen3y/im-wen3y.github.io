import { sortPublishedPosts, type Post } from './posts.ts';

export const POSTS_PER_PAGE = 10;

export function blogPageHref(page: number): string {
  if (!Number.isInteger(page) || page < 1) throw new Error('페이지 번호는 1 이상의 정수여야 합니다.');
  return page === 1 ? '/blog' : `/blog/page/${page}`;
}

export function paginatePosts(posts: Post[]) {
  const published = sortPublishedPosts(posts);
  const totalPages = Math.max(1, Math.ceil(published.length / POSTS_PER_PAGE));
  return Array.from({ length: totalPages }, (_, index) => ({
    currentPage: index + 1,
    totalPages,
    totalPosts: published.length,
    posts: published.slice(index * POSTS_PER_PAGE, (index + 1) * POSTS_PER_PAGE),
  }));
}

export type PostPage = ReturnType<typeof paginatePosts>[number];
