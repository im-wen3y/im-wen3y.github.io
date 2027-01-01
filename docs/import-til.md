# TIL에서 글 한 편 가져오기

블로그와 같은 상위 폴더에 있는 `til`에서 선택한 Markdown과 본문에 쓰인 로컬 이미지를 복사합니다. 원본은 수정하지 않습니다.

```sh
pnpm import:til ai/2026-12-02-ai-ml-dl-llm.md
```

저장소 위치가 다르면 `TIL_DIR` 환경 변수에 TIL 루트 경로를 지정합니다. 원문에는 `title`, `date` 또는 `publishedDate`, `tags`가 필요합니다. 이미지는 `![설명](assets/example.svg)`처럼 상대 경로로 작성합니다. HTML 이미지와 참조식 링크는 직접 확인합니다.

초안은 `.drafts/파일명/index.md`에, 이미지는 같은 폴더의 `images/`에 저장됩니다. 같은 이름으로 다시 실행해도 덮어쓰지 않습니다. 원문이 로컬의 `origin/main`에 없으면 저장소 링크를 사용합니다.

## 발행 전 확인

1. 초안의 제목, 요약, 발행일, 출처, 이미지와 공개해도 되는 내용을 확인합니다.
2. 글을 다듬으며 [배너 작성 규칙](../AGENTS.md#새-글-작성과-편집)에 따라 초안 폴더에 `hero.astro`를 만듭니다. 발행 시 이 파일을 `src/components/heroes/파일명.astro`로 먼저 옮깁니다.
3. 공개할 준비가 되면 `draft: false`로 바꾸고 글 폴더 전체를 `src/content/blog/` 아래로 옮깁니다.
4. `pnpm dev`로 `/blog/파일명/`을 확인하고 `pnpm build`를 실행합니다.
5. 글과 이미지, 배너를 함께 커밋해 main에 푸시하면 GitHub Pages에 배포됩니다.

검토 중에는 폴더를 `.drafts/`에 유지하세요. 이 폴더는 Git과 빌드에서 제외됩니다. 공개 저장소에 커밋한 파일은 초안 표시와 관계없이 누구나 읽을 수 있습니다.
