export function elapsedWalkMs(walk, now) {
  if (!walk) return 0;
  const end = walk.paused ? (walk.pausedAt ?? walk.started) : now;
  return Math.max(0, end - walk.started - (walk.pausedMs ?? 0));
}

export function toggleWalkPause(walk, now) {
  if (!walk) return;
  if (walk.paused) {
    walk.pausedMs = (walk.pausedMs ?? 0) + Math.max(0, now - (walk.pausedAt ?? walk.started));
    walk.pausedAt = null;
    walk.paused = false;
  } else {
    walk.pausedAt = now;
    walk.paused = true;
  }
}
