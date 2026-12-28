import { useEffect, useState } from 'react';
import baselineData from '../data/leetcode-stats.json';
import {
  fetchLiveLeetCodeStats,
  mergeLeetCodeStats,
  type LeetCodeStats,
} from '../lib/leetcode';

const BASELINE: LeetCodeStats = baselineData;

export function useLeetCodeStats() {
  const [stats, setStats] = useState<LeetCodeStats>(BASELINE);
  const [source, setSource] = useState<'static' | 'live'>('static');

  useEffect(() => {
    const endpoint = import.meta.env.VITE_LEETCODE_STATS_URL?.trim();
    if (!endpoint) return;

    let cancelled = false;

    void fetchLiveLeetCodeStats(endpoint).then((live) => {
      if (cancelled || !live) return;
      setStats((current) => mergeLeetCodeStats(current, live));
      setSource('live');
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return { stats, source };
}
