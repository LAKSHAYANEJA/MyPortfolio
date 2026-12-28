/**
 * Updates src/data/leetcode-stats.json from LeetCode's public GraphQL endpoint.
 * Safe by design:
 *  - Never downgrades solvedCount or streakDays on partial/failed responses.
 *  - Accepts legitimate contest rating changes (800–4500).
 *  - Leaves the file untouched if nothing changed (so no empty commits/deploys occur).
 *
 * Usage:
 *   node scripts/sync-leetcode.mjs
 *   node scripts/sync-leetcode.mjs --dry-run
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATS_PATH = path.resolve(__dirname, '../src/data/leetcode-stats.json');
const DRY_RUN = process.argv.includes('--dry-run');

const GRAPHQL_QUERY = `
  query portfolioStats($username: String!) {
    matchedUser(username: $username) {
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
      userCalendar {
        streak
      }
    }
    userContestRanking(username: $username) {
      rating
    }
  }
`;

async function main() {
  const rawCurrent = await fs.readFile(STATS_PATH, 'utf8');
  const current = JSON.parse(rawCurrent);
  const username = process.env.LEETCODE_USERNAME || current.username || 'lakshayaneja';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  let data;
  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'portfolio-stats-sync/1.0',
      },
      body: JSON.stringify({
        query: GRAPHQL_QUERY,
        variables: { username },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      console.log(`LeetCode returned HTTP ${res.status}; keeping existing stats unchanged.`);
      return;
    }

    const json = await res.json();
    data = json?.data;
  } catch (err) {
    console.log(`LeetCode fetch failed (${err?.message || 'unknown error'}); keeping existing stats unchanged.`);
    return;
  } finally {
    clearTimeout(timer);
  }

  const acList = data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
  const allEntry = Array.isArray(acList)
    ? acList.find((item) => item.difficulty === 'All')
    : undefined;

  const incomingSolved =
    typeof allEntry?.count === 'number' && Number.isFinite(allEntry.count)
      ? Math.floor(allEntry.count)
      : null;

  const incomingRating =
    typeof data?.userContestRanking?.rating === 'number' &&
    Number.isFinite(data.userContestRanking.rating) &&
    data.userContestRanking.rating >= 800 &&
    data.userContestRanking.rating <= 4500
      ? Math.round(data.userContestRanking.rating)
      : null;

  const incomingStreak =
    typeof data?.matchedUser?.userCalendar?.streak === 'number' &&
    Number.isFinite(data.matchedUser.userCalendar.streak)
      ? Math.floor(data.matchedUser.userCalendar.streak)
      : null;

  const next = {
    username,
    solvedCount:
      incomingSolved !== null && incomingSolved >= current.solvedCount
        ? incomingSolved
        : current.solvedCount,
    contestRating: incomingRating !== null ? incomingRating : current.contestRating,
    streakDays:
      incomingStreak !== null && incomingStreak >= (current.streakDays ?? 0)
        ? incomingStreak
        : current.streakDays,
    updatedAt: current.updatedAt,
  };

  const changed =
    next.solvedCount !== current.solvedCount ||
    next.contestRating !== current.contestRating ||
    next.streakDays !== current.streakDays;

  if (!changed) {
    console.log('No milestone or rating change detected:', JSON.stringify(current));
    return;
  }

  next.updatedAt = new Date().toISOString().slice(0, 10);
  const formatted = `${JSON.stringify(next, null, 2)}\n`;

  if (DRY_RUN) {
    console.log('[DRY RUN] Would update stats:');
    console.log('  Previous:', JSON.stringify(current));
    console.log('  Next:    ', JSON.stringify(next));
    return;
  }

  await fs.writeFile(STATS_PATH, formatted, 'utf8');
  console.log('Updated src/data/leetcode-stats.json:', JSON.stringify(next));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
