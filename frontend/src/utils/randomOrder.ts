// A stable per-session order keeps wrong-question pagination and jumps consistent.
export function randomOrderKey(seed: string, pid: string): number {
  let hash = 2166136261
  for (const char of seed + ':' + pid) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  }
  hash ^= hash >>> 16
  hash = Math.imul(hash, 0x85ebca6b)
  hash ^= hash >>> 13
  hash = Math.imul(hash, 0xc2b2ae35)
  return (hash ^ (hash >>> 16)) >>> 0
}
