export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

export function smootherstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function parsePx(raw: string, fallback: number): number {
  const stripped = (raw.endsWith("px") ? raw.slice(0, -2) : raw).trim();
  if (stripped.length === 0) {
    return fallback;
  }
  const num = Number(stripped);
  return Number.isFinite(num) ? num : fallback;
}
