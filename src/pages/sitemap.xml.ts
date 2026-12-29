import type { APIRoute } from 'astro';
import { getPublishedPosts, getTags, getPostsByTag, postHref } from '../lib/posts';
import { paginatePosts, blogPageHref } from '../lib/pagination';
import { escapeXml } from '../lib/xml';

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPublishedPosts();
  const paths = [
    '/', '/search', ...posts.map(postHref),
    ...paginatePosts(posts).map(page => blogPageHref(page.currentPage)),
    ...getTags(posts).flatMap(tag => paginatePosts(getPostsByTag(posts, tag.slug))
      .map(page => '/tags/' + tag.slug + (page.currentPage > 1 ? '/page/' + page.currentPage : ''))),
    ...new Set(posts.flatMap(post => post.data.series ? ['/series/' + post.data.series.id] : [])),
  ];
  const urls = paths.map(path => '<url><loc>' + escapeXml(new URL(path, site).href) + '</loc></url>');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
