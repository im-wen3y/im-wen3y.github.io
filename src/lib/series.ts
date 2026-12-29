import type { Post } from './posts';

export function seriesPosts(posts: Post[], id: string) {
  return posts.filter(p => !p.data.draft && p.data.series?.id === id)
    .sort((a, b) => a.data.seriesOrder! - b.data.seriesOrder!);
}
