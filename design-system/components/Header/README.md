# Header

모든 화면 상단의 공통 영역입니다.

- 높이 `layout-header` 88 (Mobile `layout-header-mobile` 72) · 하단 1px `border-default` · 스크롤 고정 안 함 [제안].
- 로고: `logo` 스타일 (Bungee 26, Mobile 21) · `text-primary` · 홈 링크. Bungee는 로고에만 씁니다.
- 메뉴 “글 · 검색” 16 · 간격 40 · 현재 메뉴는 `aria-current` + 700 `text-primary`, 나머지 500 `text-secondary`. 홈에서는 활성 메뉴 없음.
- 소개 메뉴 노출 여부는 I-01 (ABOUT-01은 2단계).
- Mobile: 로고 · 테마 · ☰(`menu`). 오른쪽 여백 8, 버튼 사이 4, 터치 영역 44.
- 테마 버튼은 현재 모드를 나타냅니다. 라이트 모드에는 해, 다크 모드에는 달을 표시하고 누르면 반대 모드로 전환합니다.
