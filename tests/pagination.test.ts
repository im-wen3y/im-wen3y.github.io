import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paginatePosts, blogPageHref } from '../src/lib/pagination.ts';
import type { Post } from '../src/lib/posts.ts';
const posts = (count: number): Post[] => Array.from({ length: count }, (_, index) => ({
  id: `post-${index}`, collection: 'blog',
  data: { title: '글', description: '요약', publishedDate: new Date(2026, 8, index + 1), tags: ['React'], draft: false },
}));
for (const count of [0, 1, 10, 11, 21]) {
  test(`${count}편을 10개 단위로 분할하고 빈 목록도 첫 페이지 유지`, () => {
    const pages = paginatePosts(posts(count));
    assert.equal(pages.length, Math.max(1, Math.ceil(count / 10)));
    assert.equal(pages.flatMap(page => page.posts).length, count);
    assert.equal(new Set(pages.flatMap(page => page.posts.map(post => post.id))).size, count);
    assert.ok(pages.every(page => page.posts.length <= 10 && page.totalPosts === count));
    assert.deepEqual(pages.map(page => page.currentPage), Array.from({ length: pages.length }, (_, index) => index + 1));
  });
}
test('draft는 페이지 수·글 수·결과에서 제외하고 최신순 유지', () => {
  const data = posts(11);
  data[10]!.data.draft = true;
  const pages = paginatePosts(data);
  assert.equal(pages.length, 1);
  assert.equal(pages[0]!.totalPosts, 10);
  assert.equal(pages[0]!.posts[0]!.id, 'post-9');
  assert.ok(!pages[0]!.posts.some(post => post.data.draft));
});
test('첫 페이지 URL은 /blog, 이후에는 /blog/page/n', () => {
  assert.equal(blogPageHref(1), '/blog');
  assert.equal(blogPageHref(2), '/blog/page/2');
  assert.throws(() => blogPageHref(0));
  assert.throws(() => blogPageHref(1.5));
});
