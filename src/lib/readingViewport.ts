interface VisibleArea {
  height: number;
  offsetTop: number;
  width: number;
  offsetLeft: number;
}

export function readingViewport(width: number, height: number, area?: VisibleArea | null, keyboard?: DOMRectReadOnly) {
  const top = Math.max(0, area?.offsetTop ?? 0);
  const rightEdge = area ? area.offsetLeft + area.width : width;
  let bottomEdge = Math.min(height, area ? area.offsetTop + area.height : height);
  // 오버레이 키보드는 두 뷰포트의 높이를 모두 유지할 수 있다.
  if (keyboard && keyboard.height > 0 && keyboard.width > 0) {
    bottomEdge = Math.min(bottomEdge, keyboard.top);
  }
  return {
    bottom: Math.max(0, height - bottomEdge),
    right: Math.max(0, width - rightEdge),
    visibleHeight: Math.max(0, bottomEdge - top),
  };
}
