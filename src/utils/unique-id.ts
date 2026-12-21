let count = 0;

function hashSeed(seed: string): string {
  let hash = 2_166_136_261;
  for (let idx = 0; idx < seed.length; idx += 1) {
    hash ^= seed.codePointAt(idx) ?? 0;
    hash = Math.imul(hash, 16_777_619);
  }
  return (hash >>> 0).toString(36);
}

/** Creates deterministic IDs when given a `seed`, or a monotonic fallback ID otherwise. */
export function uid(prefix: string, seed?: string): string {
  if (seed !== undefined) {
    return `${prefix}-${hashSeed(seed)}`;
  }
  return `${prefix}-${++count}`;
}
