export function resolveBlogCardSlot(
  visibleIndex: number,
  visibleCount: number,
): "big" | "small" | "full" {
  if (visibleIndex === visibleCount - 1 && visibleCount % 2 === 1) {
    return "full";
  }
  const cyclePos = visibleIndex % 4;
  return cyclePos === 0 || cyclePos === 3 ? "big" : "small";
}
