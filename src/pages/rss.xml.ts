import type { APIRoute } from 'astro';
import { getPublishedPosts, postHref } from '../lib/posts';
import { escapeXml } from '../lib/xml';

export const GET: APIRoute = async ({ site }) => {
  const items = (await getPublishedPosts()).map(post => {
    const url = escapeXml(new URL(postHref(post), site).href);
    return `<item><title>${escapeXml(post.data.title)}</title>
      <description>${escapeXml(post.data.description)}</description>
      <link>${url}</link><guid>${url}</guid>
      <pubDate>${post.data.publishedDate.toUTCString()}</pubDate></item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0"><channel><title>im-wen3y.dev</title><link>${site}</link>
    <description>프론트엔드 개발 과정에서 겪은 문제와 해결 기록</description>
    <language>ko</language>${items.join('')}</channel></rss>`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
