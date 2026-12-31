# im-wen3y.dev

프론트엔드 개발 중 마주친 문제와 해결 과정을 기록하는 개인 기술 블로그입니다.
Astro와 Markdown으로 만들고 GitHub Pages에 배포합니다.

[블로그](https://im-wen3y.github.io/) · [글 목록](https://im-wen3y.github.io/blog/) · [RSS](https://im-wen3y.github.io/rss.xml) · [배포 기록](https://github.com/im-wen3y/im-wen3y.github.io/actions/workflows/deploy.yml)

## 로컬에서 실행하기

Node.js 24와 [package.json](package.json)에 지정된 pnpm 버전을 사용합니다.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

기본 주소는 [localhost:4321](http://localhost:4321/)입니다.

## 글 작성하기

[src/content/blog](src/content/blog)에 Markdown 파일을 추가합니다. 예를 들어 `css-grid.md`는 `/blog/css-grid/`에 게시됩니다.

```markdown
---
title: "그리드 안에서 긴 제목이 넘치는 이유"
description: "그리드 열의 최소 너비가 말줄임 처리에 미치는 영향을 살펴봅니다."
publishedDate: 2026-12-29T14:00:00+09:00
tags: [CSS, 레이아웃]
draft: true
---

## 문제 상황

긴 제목을 넣자 카드가 화면 밖으로 밀려났습니다.
```

- `draft: true`인 글은 로컬과 배포 사이트에서 모두 제외됩니다. 미리 보려면 로컬에서 `false`로 바꿉니다. 이 필드를 생략해도 공개됩니다.
- 공개 저장소에 푸시한 원본은 초안이어도 누구나 읽을 수 있습니다.
- 수정일은 `updatedDate`에 기록합니다. 태그는 한 개 이상 필요합니다.
- 시리즈는 `src/content/series/{id}.json`에 `title`과 `description`을 작성하고 글에 `series`와 `seriesOrder`를 함께 지정합니다.

전체 필드 규칙은 [콘텐츠 스키마](src/content.config.ts)에서 확인할 수 있습니다.

## 테스트와 배포

```sh
node --test tests/*.test.ts
pnpm build
pnpm preview
```

`main`에 푸시하면 [GitHub Actions](.github/workflows/deploy.yml)가 Astro를 빌드하고 `dist/`에 생성된 정적 파일을 GitHub Pages에 게시합니다. 빌드 결과는 커밋하지 않습니다.

[배포 기록](https://github.com/im-wen3y/im-wen3y.github.io/actions/workflows/deploy.yml)에서 해당 커밋의 `build`와 `deploy` 결과를 확인합니다. 같은 브랜치를 다시 배포하려면 **Run workflow**를 선택합니다.

- 저장소의 **Settings → Pages → Build and deployment → Source**는 **GitHub Actions**로 설정합니다.
- 배포 주소가 바뀌면 [astro.config.mjs](astro.config.mjs)의 `site`도 변경합니다. 이 주소로 대표 URL, 공유 링크, RSS와 사이트맵을 생성합니다.
- 기존 Jekyll 파일은 보존하고 있습니다. 새 글은 `_posts/` 대신 `src/content/blog/`에 작성합니다.

## 관련 문서

- [화면 기획서](docs/spec.md)
- [디자인 시스템](design-system/README.md)
