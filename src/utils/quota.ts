// Free-tier daily comparison quota. Pure functions over a small serialisable
// state so the logic is unit-testable and the store just persists it.

export const FREE_COMPARES_PER_DAY = 2;
export const REWARD_COMPARES = 2;

export interface QuotaState {
  /** Local calendar day the counters belong to (YYYY-MM-DD). */
  day: string;
  /** Distinct pair keys already analysed today. */
  pairs: string[];
  /** Extra comparisons earned today (rewarded ads). */
  bonus: number;
}

export const localDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Order-independent key so A-vs-B and B-vs-A count once. */
export const pairKey = (a: string, b: string) => [a, b].sort().join('|');

/** Resets counters when the stored day is not today. */
export function rollover(s: QuotaState, today: string): QuotaState {
  return s.day === today ? s : { day: today, pairs: [], bonus: 0 };
}

export const remaining = (s: QuotaState) => Math.max(0, FREE_COMPARES_PER_DAY + s.bonus - s.pairs.length);

export type QuotaDecision = { allowed: true; state: QuotaState } | { allowed: false; state: QuotaState };

/**
 * Decide whether `key` may be shown. Pairs already seen today stay free;
 * a new pair consumes one comparison if any remain.
 */
export function requestPair(s0: QuotaState, key: string, today: string, isPro: boolean): QuotaDecision {
  const s = rollover(s0, today);
  if (isPro || s.pairs.includes(key)) return { allowed: true, state: s };
  if (remaining(s) > 0) return { allowed: true, state: { ...s, pairs: [...s.pairs, key] } };
  return { allowed: false, state: s };
}

export function grantReward(s0: QuotaState, today: string): QuotaState {
  const s = rollover(s0, today);
  return { ...s, bonus: s.bonus + REWARD_COMPARES };
}
