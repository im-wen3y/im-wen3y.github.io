---
title: "모바일 목차 버튼, 키보드가 올라오면 가려지지 않을까?"
description: "블로그 목차 버튼을 오른쪽 아래에 두면서 Android Chrome과 iOS Safari의 뷰포트 동작을 비교했다. 주소창이 접힐 때와 키보드가 뜰 때 버튼 위치를 어떻게 계산했는지 정리했다."
publishedDate: 2026-12-29T14:00:00+09:00
tags: [크로스 브라우징, CSS, JavaScript]
draft: false
---

## 오른쪽 아래에서 16px

이 블로그의 모바일 목차를 만들면서 세 가지 모양을 놓고 봤다. 화면 아래 한 줄을 다 쓰는 바, 아래로 읽을 때 숨는 바, 구석에 작게 떠 있는 버튼. 본문을 넓게 쓰면서 읽던 위치에서 바로 목차를 열고 싶어서 작은 버튼을 골랐다. 위치는 오른쪽 아래.

```css
.reading-tools {
  position: fixed;
  right: 16px;
  bottom: 16px;
}
```

여기서 말하는 **아래가 어디까지일까?** 주소창이 접히면 글을 읽을 수 있는 공간이 늘어난다. 키보드가 올라오면 반대로 줄어든다. 그때도 버튼이 눈에 보이는 곳에 있을까?

지금 글 상세에는 입력창이 없다. 당장 스크롤하면서 마주치는 건 주소창과 하단 도구 막대다. 키보드는 같은 버튼을 입력창이 있는 화면에 뒀을 때도 이 계산이 맞을지 궁금해서 같이 살펴봤다.

## Android와 iOS로 나누면 될 줄 알았다

처음엔 Android용 높이 계산과 iOS용 높이 계산을 따로 둬야 할 것 같았다. 그런데 [Chrome의 키보드 동작 변경 기록](https://developer.chrome.com/blog/viewport-resize-behavior)을 읽다가 같은 Android에서도 버전에 따라 기준이 바뀌었다는 걸 알았다.

브라우저에서 화면 높이를 볼 때 구분해야 할 값이 두 개 있다.

- **레이아웃 뷰포트**는 페이지가 배치되는 기준 영역이다. 이 글의 고정 버튼은 이 영역의 아래쪽을 기준으로 놓인다. 표준 모드에서 높이는 `document.documentElement.clientHeight`로 읽는다.
- **시각적 뷰포트**는 지금 눈에 보이는 영역이다. `window.visualViewport.height`로 높이를, `offsetTop`으로 레이아웃 뷰포트 안에서 보이는 영역이 시작하는 위치를 읽을 수 있다.

### 키보드가 열렸을 때

| 브라우저의 동작 | 고정 버튼에 생기는 일 |
| --- | --- |
| 보이는 영역만 줄어든다 | 레이아웃 아래쪽에 남아 있는 버튼이 키보드 뒤로 갈 수 있다. |
| 두 영역이 함께 줄어든다 | 버튼도 이미 올라와 있다. 키보드 높이를 또 빼면 버튼이 너무 높이 뜬다. |
| 두 영역을 그대로 두고 키보드가 덮는다 | 두 높이를 비교해도 차이가 없다. 키보드가 차지한 영역을 따로 알아야 한다. |

iOS Safari와 Android Chrome 108 이후의 기본 동작은 첫 번째에 해당한다. 이전 Android Chrome은 두 번째였다. Chrome에서 지원하는 `interactive-widget` 설정으로도 동작이 달라질 수 있다. 게다가 Chrome 108의 변경 대상에서 Android WebView는 빠져 있었다. 앱 안에서 연 페이지도 Chrome과 같다고 가정하기 어려웠다.

그래서 운영체제 이름으로 분기하는 대신, **브라우저가 버튼을 이미 얼마나 옮겨 줬는지**부터 확인하기로 했다.

## 320px을 올리면 90px이 남는 이유

테스트에 쓴 숫자로 계산해 봤다. 단위는 모두 CSS 픽셀이다.

레이아웃 높이가 800이고 키보드가 올라온 뒤 보이는 높이가 480이라면, 둘의 차이는 320이다. 그런데 브라우저가 입력창을 보여 주려고 화면을 밀어서 보이는 영역이 위에서 90만큼 내려간 지점부터 시작한다면?

```text
  0 ─ 레이아웃 시작
 90 ┌ 보이는 영역 시작
    │ 높이 480
570 └ 보이는 영역 끝 (90 + 480)
    │ 가려진 아래쪽 230
800 ─ 레이아웃 끝
```

버튼의 기준점은 800이고 옮겨 갈 지점은 570이다. 필요한 보정은 **230px**이다. 320px을 그대로 올리면 위쪽에서 이미 밀린 90px까지 한 번 더 반영한다.

실제 코드에서 아래쪽 계산만 떼어 내면 이렇다.

```js
const layoutHeight = document.documentElement.clientHeight;
const viewport = window.visualViewport;
const visibleBottom = viewport
  ? viewport.offsetTop + viewport.height
  : layoutHeight;

const covered = Math.max(0, layoutHeight - visibleBottom);
```

반대로 레이아웃과 보이는 영역이 둘 다 480으로 줄고 위쪽 이동이 없다면 보정값은 0이다. 이 경우엔 원래 정한 16px만 띄우면 된다.

여기서 변수 이름을 `keyboardHeight`로 짓지 않았다. 손가락으로 화면을 확대해도 보이는 영역이 줄어든다. 이 값만 보고 키보드가 열렸다고 판단하면 화면 확대까지 키보드 입력으로 오해하게 된다.

### 키보드가 화면 위를 덮는 경우

두 높이가 모두 그대로라면 위 계산만으로는 가려진 부분을 알 수 없다. [VirtualKeyboard API](https://developer.mozilla.org/en-US/docs/Web/API/VirtualKeyboard_API)를 지원하고 키보드 영역을 제공하는 환경에서는 `boundingRect.top`도 확인했다. 보이는 영역의 하단과 키보드 상단 중 더 위에 있는 쪽을 경계로 삼았다.

이미 화면이 줄어든 경우에도 같은 공간을 두 번 빼지 않기 위해서다. 다만 이 API가 없고 뷰포트도 변하지 않으면 가려진 높이를 알아낼 수 없다. 태블릿에서 키보드를 화면 가운데 띄우면 버튼과 겹치지 않아도 위로 올라갈 수 있다. 지금 계산은 화면 아래에 붙는 키보드를 기준으로 했다.

## 주소창 높이는 몇 px로 잡았나

주소창 높이를 상수로 두면 같은 브라우저에서도 스크롤 한 번에 값이 틀릴 수 있다. 목차를 여는 버튼과 눌렀을 때 아래에서 올라오는 창은 필요한 값도 달랐다.

### 버튼은 아래쪽 여백을 정한다

버튼에는 기본 간격을 주고, 기기의 안전 여백과 앞에서 계산한 가림 영역 중 큰 값을 더했다. 예를 들어 안전 여백이 34px이고 가려진 영역이 230px이라면 버튼의 아래 여백은 246px이다. 이미 가려진 230px 안에 들어 있는 34px을 따로 더하지 않았다.

```css
.reading-tools {
  bottom: calc(
    var(--space-4) + max(env(safe-area-inset-bottom), var(--covered, 0px))
  );
}
```

이 블로그의 `--space-4`는 16px이다. `safe-area-inset-bottom`은 홈 인디케이터 같은 요소를 피하기 위한 안전 여백이다. 주소창 높이를 알려 주는 값으로 쓰지는 않았다.

### 목차 창은 최대 높이를 정한다

목차가 길어도 화면을 전부 덮지 않게 하고 싶었다. 그래서 브라우저 도구 막대가 펼쳐지고 접힐 때 달라지는 높이를 따라가는 `dvh`를 썼다.

```css
dialog {
  max-height: 72vh;
  max-height: min(72dvh, calc(var(--visible-height, 100dvh) - var(--space-4)));
}
```

평소엔 현재 화면 높이의 72%까지만 쓴다. 키보드 때문에 실제로 쓸 수 있는 공간이 더 좁아지면 보이는 높이에서 16px을 뺀 값으로 제한한다. 첫 줄은 `dvh`를 지원하지 않는 브라우저를 위해 남겼다.

[뷰포트 단위 설명](https://web.dev/blog/viewport-units)을 보면 화면 키보드는 기본적으로 브라우저 도구 막대와 다르게 취급된다. `dvh`가 주소창 변화에 대응한다고 해서 키보드 높이까지 항상 반영하는 건 아니다.

화면이 밀리면 높이가 같아도 시작 위치가 바뀐다. 그래서 `visualViewport`의 `resize`와 `scroll`을 함께 듣고, 한 프레임 안에 이벤트가 여러 번 들어오면 `requestAnimationFrame`에서 한 번만 다시 계산한다.

## 어디까지 확인했나

계산 테스트 네 개를 추가했다. 두 영역이 함께 줄어드는 경우, 위쪽이 90px 밀리는 경우, 도구 막대가 접혔다 다시 펼쳐지는 경우, 키보드 영역과 줄어든 화면이 겹치는 경우다. 네 개 모두 통과했다.

내장 브라우저에서는 390×760 화면에서 버튼의 오른쪽과 아래쪽 여백이 각각 16px인 걸 확인했다. 목차를 연 채로 360×395까지 줄여도 창 아래쪽이 화면 끝에 맞았다. 항목을 누르면 해당 제목으로 이동했고 포커스도 목차 버튼으로 돌아왔다.

여기서 360×395는 브라우저 창을 직접 줄인 크기다. 실제 스마트폰에서 키보드를 띄운 결과와는 구분해야 한다.

### 실기기에서 다음으로 확인할 것

1. iPhone Safari와 Android Chrome에서 같은 글을 열고 스크롤한다. 주소창이 접혔다가 다시 나타났을 때 버튼이 가려지거나 빈 공간이 남는지 본다.
2. 입력창을 둔 테스트 화면에서 아래쪽 입력창을 누른다. 키보드를 열고 닫을 때 `clientHeight`, `visualViewport.height`, `offsetTop`을 함께 기록한다.
3. 같은 화면을 앱 내 브라우저에서도 연다. 키보드가 뜰 때 어떤 값이 바뀌는지, 닫은 뒤 버튼이 원래 자리로 돌아오는지 비교한다.

처음엔 Android와 iOS에서 키보드 높이가 얼마나 다른지가 궁금했다. 계산을 해 보니 같은 480px이 보여도 버튼을 230px 올려야 할 때가 있고, 그대로 둬야 할 때가 있었다. 다음에 하단 버튼이 가려졌다는 제보를 받으면 화면 높이와 함께 **보이는 영역이 어디서 시작하는지**도 확인할 생각이다.

## 참고 자료

- [Chrome Developers · Android Chrome의 키보드와 뷰포트 변경](https://developer.chrome.com/blog/viewport-resize-behavior)
- [WebKit · Safari의 Visual Viewport API 지원](https://webkit.org/blog/9674/new-webkit-features-in-safari-13/)
- [MDN · VisualViewport의 속성과 이벤트](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport)
- [MDN · CSS env()와 안전 여백](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env)
- [web.dev · 작은 뷰포트, 큰 뷰포트, 동적 뷰포트 단위](https://web.dev/blog/viewport-units)
