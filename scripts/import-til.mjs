import { parseFrontmatter } from 'astro/markdown';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';

const repository = 'https://github.com/im-wen3y/til';

function sourceFile(root, path) {
  const file = realpathSync(path);
  if (!file.startsWith(root + sep)) throw new Error('TIL 저장소 안의 파일만 가져올 수 있습니다.');
  return file;
}

function sourceLink(root, path) {
  try {
    const commit = execFileSync('git', ['-C', root, 'rev-parse', '--verify', 'origin/main'], { encoding: 'utf8', stdio: ['ignore','pipe','ignore'] }).trim();
    execFileSync('git', ['-C', root, 'cat-file', '-e', commit + ':' + path], { stdio: 'ignore' });
    return repository + '/blob/' + commit + '/' + path.split('/').map(encodeURIComponent).join('/');
  } catch {
    return repository;
  }
}

export function importTil(input, til, project) {
  if (!input?.endsWith('.md')) throw new Error('사용법: pnpm import:til ai/2026-12-02-ai-ml-dl-llm.md');
  const root = realpathSync(til);
  const file = sourceFile(root, resolve(root, input));
  const slug = basename(file, '.md');
  if (!/^[\p{L}\p{N}_-]+$/u.test(slug)) throw new Error('파일명에는 문자, 숫자, 밑줄, 하이픈만 사용할 수 있습니다.');
  const blog = join(project, 'src/content/blog', slug);
  const folder = join(project, '.drafts', slug);
  const output = join(folder, 'index.md');
  const images = join(folder, 'images');
  if (existsSync(folder) || existsSync(blog) || existsSync(blog + '.md')) throw new Error('이미 가져온 글이나 이미지가 있습니다. 기존 파일을 유지합니다.');

  const { frontmatter: meta, content } = parseFrontmatter(readFileSync(file, 'utf8'));
  const title = meta.title?.trim();
  const date = new Date(meta.date ?? meta.publishedDate);
  if (!title || !Number.isFinite(date.getTime()) || !Array.isArray(meta.tags) || !meta.tags.length ||
      !meta.tags.every(tag => typeof tag === 'string' && tag.trim())) {
    throw new Error('원문의 title, date, tags를 확인하세요.');
  }
  let body = content.trim();
  if (body.split('\n')[0].trim() === '# ' + title) body = body.slice(('# ' + title).length).trimStart();
  const summary = body.split(/\r?\n\s*\r?\n/).find(p => /^[\p{L}]/u.test(p) && p.length >= 30);
  const fields = {
    title, description: meta.description?.trim() || summary?.replace(/\s+/g, ' ').slice(0, 160) || title,
    publishedDate: date.toISOString(), tags: meta.tags, draft: true,
  };
  const header = Object.entries(fields).map(([key, value]) => key + ': ' + JSON.stringify(value)).join('\n');
  const files = new Map();
  // 코드 예제 안의 이미지 문법은 원문 그대로 둔다.
  body = body.replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1\s*$|(`+)[^\n]*?\2|(!\[[^\]\n]*\]\(<?)([^>\s)]+)/gm,
    (match, fence, code, prefix, url) => {
      if (!prefix || /^(?:https?:|data:|\/\/)/i.test(url)) return match;
      const image = sourceFile(root, resolve(dirname(file), decodeURIComponent(url)));
      const name = basename(image);
      if (!/\.(svg|png|jpe?g|webp|avif|gif)$/i.test(name)) throw new Error('지원하지 않는 이미지: ' + name);
      if (files.has(name) && files.get(name) !== image) throw new Error('이미지 파일명 중복: ' + name);
      files.set(name, image);
      return prefix + './images/' + encodeURIComponent(name);
    });
  const link = sourceLink(root, relative(root, file));
  if (!body.includes('](' + link + ')')) body += '\n\n---\n\n[학습 기록' + (link === repository ? ' 저장소' : ' 원문') + '](' + link + ')';
  mkdirSync(dirname(folder), { recursive: true });
  mkdirSync(folder);
  try {
    if (files.size) mkdirSync(images);
    for (const [name, image] of files) copyFileSync(image, join(images, name));
    writeFileSync(output, '---\n' + header + '\n---\n\n' + body + '\n', { flag: 'wx' });
  } catch (error) {
    rmSync(folder, { recursive: true });
    throw error;
  }
  return { output, count: files.size };
}

if (import.meta.main) {
  try {
    const result = importTil(process.argv[2], process.env.TIL_DIR || '../til', '.');
    console.log('초안 생성 완료 · ' + result.output + ' · 이미지 ' + result.count + '개');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
