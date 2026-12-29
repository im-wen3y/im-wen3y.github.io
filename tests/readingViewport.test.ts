import test from 'node:test';
import assert from 'node:assert/strict';
import { readingViewport } from '../src/lib/readingViewport.ts';

const area = {width: 390, height: 480, offsetTop: 0, offsetLeft: 0};
test('레이아웃도 줄어들면 키보드 높이를 두 번 빼지 않는다', () => {
  assert.equal(readingViewport(390, 480, area).bottom, 0);
});
test('입력 포커스로 화면이 밀린 경우 실제 보이는 하단을 따른다', () => {
  assert.deepEqual(readingViewport(390, 800, {...area, offsetTop: 90}), {bottom:230, right:0, visibleHeight:480});
});
test('브라우저 도구 막대가 접혔다 다시 나타나도 이전 높이를 누적하지 않는다', () => {
  const offsets = [710,800,745].map(height => readingViewport(390, 800, {...area, height}).bottom);
  assert.deepEqual(offsets, [90,0,55]);
});
test('키보드 영역과 줄어든 화면이 겹치면 한 번만 보정한다', () => {
  const keyboard = {top:480, height:320, width:390} as DOMRectReadOnly;
  assert.equal(readingViewport(390,800,null,keyboard).bottom,320);
  assert.equal(readingViewport(390,800,area,keyboard).bottom,320);
});
