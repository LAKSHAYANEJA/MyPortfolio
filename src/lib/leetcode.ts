export interface LeetCodeStats {
  username: string;
  solvedCount: number;
  contestRating: number;
  streakDays?: number;
  updatedAt: string;
}

export function formatMilestone(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return '0';
  if (count < 100) return `${Math.floor(count)}+`;
  const rounded = Math.floor(count / 100) * 100;
  return `${rounded.toLocaleString('en-US')}+`;
}

export function formatRating(rating: number): string {
  if (!Number.isFinite(rating) || rating <= 0) return 'Unrated';
  return `${Math.floor(rating).toLocaleString('en-US')}+`;
}

export function formatLeetCodeDetail(stats: LeetCodeStats): string {
  const parts = [
    `${formatRating(stats.contestRating)} contest rating`,
    `${formatMilestone(stats.solvedCount)} problems solved`,
  ];
  if (stats.streakDays && stats.streakDays > 0) {
    parts.push(`${stats.streakDays}+ day streak`);
  }
  return parts.join(' · ');
}

export function isValidStatsPayload(value: unknown): value is Partial<LeetCodeStats> {
  return typeof value === 'object' && value !== null;
}

export function mergeLeetCodeStats(
  baseline: LeetCodeStats,
  incoming: unknown
): LeetCodeStats {
  if (!isValidStatsPayload(incoming)) return baseline;

  const solved =
    typeof incoming.solvedCount === 'number' &&
    Number.isFinite(incoming.solvedCount) &&
    incoming.solvedCount >= baseline.solvedCount
      ? Math.floor(incoming.solvedCount)
      : baseline.solvedCount;

  // Rating can legitimately go down or up after a contest, so accept any sane positive rating.
  const rating =
    typeof incoming.contestRating === 'number' &&
    Number.isFinite(incoming.contestRating) &&
    incoming.contestRating >= 800 &&
    incoming.contestRating <= 4500
      ? Math.round(incoming.contestRating)
      : baseline.contestRating;

  const streakDays =
    typeof incoming.streakDays === 'number' &&
    Number.isFinite(incoming.streakDays) &&
    incoming.streakDays >= (baseline.streakDays ?? 0)
      ? Math.floor(incoming.streakDays)
      : baseline.streakDays;

  const updatedAt =
    typeof incoming.updatedAt === 'string' && incoming.updatedAt.trim().length > 0
      ? incoming.updatedAt.trim()
      : baseline.updatedAt;

  return {
    username: baseline.username,
    solvedCount: solved,
    contestRating: rating,
    streakDays,
    updatedAt,
  };
}

export async function fetchLiveLeetCodeStats(
  endpoint: string,
  timeoutMs = 4500
): Promise<Partial<LeetCodeStats> | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const data: unknown = await response.json();
    return isValidStatsPayload(data) ? data : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}
