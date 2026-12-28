/**
 * Cloudflare Worker: Edge-cached LeetCode stats proxy for Lakshay Aneja's portfolio.
 * Free tier: 100,000 requests/day. No database, no cron required.
 *
 * Deploy separately from `workers/leetcode-stats`:
 *   npx wrangler deploy
 * Then set VITE_LEETCODE_STATS_URL in Cloudflare Pages environment variables.
 */

const DEFAULT_USERNAME = 'lakshayaneja';
const CACHE_TTL_SECONDS = 3600; // 1 hour fresh at edge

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

export default {
  async fetch(request, env, ctx) {
    const origin = env.ALLOWED_ORIGIN || '*';
    const corsHeaders = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'GET') {
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
    }

    const cache = caches.default;
    const cacheKey = new Request(request.url, { method: 'GET' });
    const cached = await cache.match(cacheKey);
    if (cached) {
      return cached;
    }

    const username = env.LEETCODE_USERNAME || DEFAULT_USERNAME;

    try {
      const lcRes = await fetch('https://leetcode.com/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'portfolio-stats-worker/1.0',
        },
        body: JSON.stringify({
          query: GRAPHQL_QUERY,
          variables: { username },
        }),
      });

      if (!lcRes.ok) {
        return new Response(JSON.stringify({ error: 'upstream_unavailable' }), {
          status: 502,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const json = await lcRes.json();
      const acList = json?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum || [];
      const allEntry = acList.find((item) => item.difficulty === 'All');
      const solvedCount = typeof allEntry?.count === 'number' ? allEntry.count : null;
      const rawRating = json?.data?.userContestRanking?.rating;
      const contestRating = typeof rawRating === 'number' ? Math.round(rawRating) : null;
      const rawStreak = json?.data?.matchedUser?.userCalendar?.streak;
      const streakDays = typeof rawStreak === 'number' ? rawStreak : undefined;

      const payload = {
        username,
        solvedCount,
        contestRating,
        streakDays,
        updatedAt: new Date().toISOString().slice(0, 10),
      };

      const response = new Response(JSON.stringify(payload), {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
          'Cache-Control': `public, max-age=${CACHE_TTL_SECONDS}, s-maxage=${CACHE_TTL_SECONDS}, stale-while-revalidate=86400`,
        },
      });

      ctx.waitUntil(cache.put(cacheKey, response.clone()));
      return response;
    } catch {
      return new Response(JSON.stringify({ error: 'fetch_failed' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
  },
};
