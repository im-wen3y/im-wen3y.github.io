import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseFrontmatter } from 'astro/markdown';
import { importTil } from '../scripts/import-til.mjs';

function fixture(t: import('node:test').TestContext) {
  const project = mkdtempSync(join(tmpdir(), 'blog-test-'));
  t.after(() => rmSync(project, { recursive: true }));
  const til = join(project, 'til');
  mkdirSync(til);
  const original = '---\ntitle: 학습 기록\ndate: 2026-12-02\ntags: [AI]\n---\n# 학습 기록\n\n![그림](a.svg)\n\n```md\n![예시](skip.png)\n```';
  writeFileSync(join(til, 'day.md'), original);
  return { project, til, original };
}

test('원본을 보존하고 실제 이미지만 복사하며 기존 초안은 덮어쓰지 않는다', t => {
  const { til, project, original } = fixture(t);
  writeFileSync(join(til, 'a.svg'), '<svg/>');
  const { output, count } = importTil('day.md', til, project);
  assert.equal(count, 1);
  const { frontmatter, content } = parseFrontmatter(readFileSync(output, 'utf8'));
  assert.equal(frontmatter.draft, true);
  assert.equal(frontmatter.publishedDate, '2026-12-02T00:00:00.000Z');
  assert.ok(!content.includes('# 학습 기록'));
  assert.ok(content.includes('./images/a.svg'));
  assert.ok(content.includes('![예시](skip.png)'));
  assert.ok(content.includes('https://github.com/im-wen3y/til'));
  assert.equal(readFileSync(join(til, 'day.md'), 'utf8'), original);
  writeFileSync(output, '수정 중');
  assert.throws(() => importTil('day.md', til, project), /이미 가져온/);
  assert.equal(readFileSync(output, 'utf8'), '수정 중');
});

test('이미지가 누락되거나 원본이 저장소 밖이면 초안을 남기지 않는다', t => {
  const { til, project } = fixture(t);
  assert.throws(() => importTil('day.md', til, project), /ENOENT/);
  writeFileSync(join(project, 'other.md'), '외부 파일');
  assert.throws(() => importTil('../other.md', til, project), /TIL 저장소/);
  assert.ok(!existsSync(join(project, '.drafts')));
});
