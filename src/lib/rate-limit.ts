const requestWindows = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
) {
  const now = Date.now();
  const entries = requestWindows.get(key) ?? [];
  const activeEntries = entries.filter((entry) => now - entry < windowMs);

  if (activeEntries.length >= maxRequests) {
    requestWindows.set(key, activeEntries);
    return false;
  }

  activeEntries.push(now);
  requestWindows.set(key, activeEntries);
  return true;
}
