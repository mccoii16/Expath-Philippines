export function nextSlideIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return (current + 1) % total;
}

export function prevSlideIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return (current - 1 + total) % total;
}

export function resolveSwipeAction(
  deltaX: number,
  thresholdPx = 44
): 'next' | 'prev' | null {
  if (Math.abs(deltaX) < thresholdPx) return null;
  return deltaX < 0 ? 'next' : 'prev';
}

export function formatSlideCounter(index: number, total: number): string {
  const safeTotal = Math.max(0, total);
  const safeIndex = safeTotal > 0 ? Math.min(Math.max(0, index), safeTotal - 1) + 1 : 0;
  return `${String(safeIndex).padStart(2, '0')} / ${String(safeTotal).padStart(2, '0')}`;
}
