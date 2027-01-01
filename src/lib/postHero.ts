import type { AstroComponentFactory } from 'astro/runtime/server';

const heroes = import.meta.glob<AstroComponentFactory>('../components/heroes/*.astro', {
  eager: true,
  import: 'default',
});

export function getPostHero(id: string) {
  return heroes[`../components/heroes/${id}.astro`];
}
