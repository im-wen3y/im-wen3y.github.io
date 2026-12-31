# im-wen3y.dev

프론트엔드 개발 중 만난 문제를 재현하고 해결 과정을 기록하는 개인 기술 블로그입니다. 긴 글을 작은 화면에서도 편하게 읽고, 다시 필요한 내용을 본문 속 단어로 찾을 수 있도록 설계했습니다.

[블로그 방문하기](https://im-wen3y.github.io/) · [글 검색](https://im-wen3y.github.io/search/) · [디자인 시스템](https://im-wen3y.github.io/design-system/) · [RSS](https://im-wen3y.github.io/rss.xml)

## 주요 기능과 설계

### 화면 너비에 따라 달라지는 목차

모바일에서 고정된 목차 버튼은 본문을 가리고, 가상 키보드나 브라우저 주소창이 나타나면 위치가 달라질 수 있습니다. 화면에서 본문과 목차가 함께 쓸 수 있는 공간을 기준으로 표시 방식을 나눴습니다.

| 화면 너비 | 목차 동작 |
| --- | --- |
| 768px 미만 | 목차를 숨겨 본문에 공간을 확보합니다. |
| 768px 이상 1200px 미만 | 날짜 아래에서 목차를 펼칩니다. 항목을 선택하면 목록이 접히고 해당 제목으로 이동합니다. |
| 1200px 이상 | 본문 오른쪽에 목차를 고정하고 읽고 있는 구간을 표시합니다. |

[모바일 뷰포트를 비교한 글](https://im-wen3y.github.io/blog/mobile-viewport/) · [목차 구현](src/components/Toc.astro) · [태블릿 펼침 동작](src/components/TocDropdown.astro)

### 별도 서버 없이 본문 검색하기

빌드할 때 공개 글의 제목과 본문을 모아 JSON 검색 색인을 만듭니다. 검색어가 있을 때만 브라우저에서 색인을 불러옵니다. 색인과 검색어에 같은 유니코드 정규화 방식(NFC)을 적용해 한글의 자모 결합 방식이 달라도 같은 단어를 찾을 수 있습니다.

[색인 생성](src/pages/search-index.json.ts) · [검색 화면](src/pages/search.astro)

### Markdown에서 글 목록과 피드까지

Astro Content Collections와 Zod로 글의 제목, 발행일, 태그를 검증합니다. 시리즈에 속한 글은 발행일과 별도로 정한 순서에 따라 이전 글과 다음 글을 연결합니다. 글 목록, 검색 색인, RSS, 사이트맵은 같은 공개 글 목록을 사용해 초안을 일관되게 제외합니다.

[콘텐츠 스키마](src/content.config.ts) · [글 정렬과 탐색](src/lib/posts.ts) · [테스트](tests/)

### 읽기와 코드 활용을 위한 인터페이스

- 라이트·다크 테마에 같은 색상 토큰 이름을 사용하고 브라우저에 사용자의 선택을 저장합니다.
- 태그 배경은 높이 32px로 표시하면서 터치 영역은 최소 44px로 유지합니다.
- 코드 블록은 내부에서 가로로 스크롤할 수 있고, 복사 버튼으로 예제 코드를 가져갈 수 있습니다.

[디자인 토큰](design-system/tokens.css) · [테마 전환](src/components/Header.astro) · [코드 복사](src/components/CodeCopy.astro)

## 기술 구성과 배포

Astro와 TypeScript로 화면을 구성하고 Markdown을 정적 HTML로 빌드합니다. `main`에 변경 사항이 올라오면 [GitHub Actions](.github/workflows/deploy.yml)가 빌드 결과를 GitHub Pages에 배포합니다.

## 로컬 실행

Node.js 24와 pnpm 12.5.1을 사용합니다.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

[localhost:4321](http://localhost:4321/)에서 확인할 수 있습니다. 테스트는 `node --test tests/*.test.ts`, 배포용 빌드는 `pnpm build`로 실행합니다.
