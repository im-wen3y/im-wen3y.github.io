import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const tokens = JSON.parse(readFileSync(new URL('../design-system/tokens.json', import.meta.url), 'utf8'));
const css = readFileSync(new URL('../design-system/tokens.css', import.meta.url), 'utf8');
const luminance = hex => {
  const [r, g, b] = hex.slice(1).match(/../g).map(channel => parseInt(channel, 16) / 255)
    .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
};
const ratio = (a, b) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);
const pairs = [
  ['text-primary', 'bg-canvas'], ['text-primary', 'bg-surface'],
  ['text-secondary', 'bg-canvas'], ['text-secondary', 'bg-surface'],
  ['accent-primary', 'bg-canvas'], ['accent-primary', 'bg-surface'],
  ['accent-hover', 'bg-canvas'], ['text-on-accent', 'accent-primary'], ['text-on-accent', 'accent-hover'],
  ['text-accent-strong', 'bg-accent-subtle'], ['text-on-secondary', 'bg-secondary-subtle'],
  ['text-on-highlight', 'bg-highlight'], ['selection-text', 'selection-bg'],
  ['code-text', 'bg-code'], ['code-comment', 'bg-code'], ['code-keyword', 'bg-code'],
];
for (const theme of ['light', 'dark']) {
  const block = css.match(theme === 'light' ? /\[data-theme="light"\] \{([^}]+)\}/ : /\[data-theme="dark"\] \{([^}]+)\}/)[1];
  const values = Object.fromEntries(tokens.color.tokens.map(token => [token.name, typeof token.value === 'string' ? token.value : token.value[theme]]));
  for (const [name, value] of Object.entries(values)) {
    const expected = value.replace(/\{([^}]+)\}/g, (_, key) => `var(--${key})`);
    assert.ok(block.includes(`--${name}: ${expected};`), `${theme}: ${name}의 JSON/CSS 불일치`);
  }
  for (const [foreground, background] of pairs) {
    const contrast = ratio(values[foreground], values[background]);
    assert.ok(contrast >= 4.5, `${theme}: ${foreground}/${background} ${contrast.toFixed(2)}:1`);
  }
  console.log(`${theme}: ${pairs.length}개 텍스트 대비 쌍 4.5:1 이상, JSON/CSS 일치`);
}
for (const [family, scale] of Object.entries(tokens.color.primitives)) {
  for (const [step, value] of Object.entries(scale)) assert.ok(css.includes(`--${family}-${step}: ${value};`));
}
console.log('원색 스케일 30개 JSON/CSS 일치');
