import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name: string) => readFileSync(new URL('../design-system/' + name, import.meta.url), 'utf8');
const tokens = JSON.parse(read('tokens.json'));
const [desktop, mobile] = read('tokens.css').split('@media (max-width: 767px)');
function size(css: string, name: string) {
  return css.match(new RegExp('--font-size-' + name + ': ([0-9]+px);'))?.[1];
}

test('글자 크기 원본과 PC 및 모바일 CSS 변수가 일치한다', () => {
  for (const group of tokens.type.groups) {
    for (const style of group.styles) {
      const key = style.aliasOf ?? style.name;
      assert.equal(size(desktop, key), style.fontSize, style.name);
      assert.equal(size(mobile, key) ?? size(desktop, key), style.mobileFontSize, style.name);
    }
  }
});

test('간격과 모서리 토큰이 CSS와 일치한다', () => {
  for (const token of [...tokens.spacing.tokens, ...tokens.radius.tokens]) {
    assert.ok(desktop.includes('--' + token.name + ': ' + token.value + ';'), token.name);
  }
});
