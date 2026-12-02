import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildQuiz, scoreAnswer, seededRng, shuffle } from '../src/utils/quiz.ts';
import { grantReward, localDay, pairKey, remaining, requestPair, type QuotaState } from '../src/utils/quota.ts';

const fresh: QuotaState = { day: '2026-11-30', pairs: [], bonus: 0 };
const D = '2026-11-30';

test('pair key ignores order', () => {
  assert.equal(pairKey('su-35s', 'f-16v'), pairKey('f-16v', 'su-35s'));
});

test('free tier allows two distinct pairs per day, repeats are free', () => {
  let s = fresh;
  for (const k of ['a|b', 'a|c']) {
    const r = requestPair(s, k, D, false);
    assert.ok(r.allowed);
    s = r.state;
  }
  assert.equal(remaining(s), 0);
  assert.ok(requestPair(s, 'a|b', D, false).allowed, 'already-seen pair stays visible');
  assert.ok(!requestPair(s, 'b|c', D, false).allowed, 'third new pair is blocked');
});

test('rewarded ad adds two comparisons', () => {
  let s: QuotaState = { ...fresh, pairs: ['a|b', 'a|c'] };
  s = grantReward(s, D);
  assert.equal(remaining(s), 2);
  assert.ok(requestPair(s, 'b|c', D, false).allowed);
});

test('counters reset on a new day, including bonus', () => {
  const s: QuotaState = { day: '2026-11-29', pairs: ['a|b', 'a|c'], bonus: 4 };
  const r = requestPair(s, 'x|y', D, false);
  assert.ok(r.allowed);
  assert.deepEqual(r.state, { day: D, pairs: ['x|y'], bonus: 0 });
});

test('pro is never blocked and does not consume quota', () => {
  const s: QuotaState = { ...fresh, pairs: ['a|b', 'a|c'] };
  const r = requestPair(s, 'z|q', D, true);
  assert.ok(r.allowed);
  assert.deepEqual(r.state.pairs, ['a|b', 'a|c']);
});

test('localDay formats with zero padding', () => {
  assert.equal(localDay(new Date(2026, 0, 5)), '2026-01-05');
});

test('shuffle is a permutation and deterministic per seed', () => {
  const x = shuffle([1, 2, 3, 4, 5], seededRng(1));
  assert.deepEqual([...x].sort(), [1, 2, 3, 4, 5]);
  assert.deepEqual(shuffle([1, 2, 3, 4, 5], seededRng(1)), x);
});

test('quiz has unique answers, correct option count and answer among options', () => {
  const pool = Array.from({ length: 12 }, (_, i) => ({ id: `p${i}`, g: i % 3 === 0 ? 'x' : 'y' }));
  const qs = buildQuiz(pool, { count: 10, options: 4, key: (p) => p.id, group: (p) => p.g, rng: seededRng(7) });
  assert.equal(qs.length, 10);
  assert.equal(new Set(qs.map((q) => q.answer.id)).size, 10);
  for (const q of qs) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options.map((o) => o.id)).size, 4);
    assert.ok(q.options.includes(q.answer));
  }
});

test('quiz prefers same-group distractors', () => {
  const pool = [...'abcdef'].map((id) => ({ id, g: 'same' })).concat([...'uvwxyz'].map((id) => ({ id, g: 'other' })));
  const qs = buildQuiz(pool, { count: 6, options: 4, key: (p) => p.id, group: (p) => p.g, rng: seededRng(3) });
  for (const q of qs) assert.ok(q.options.every((o) => o.g === q.answer.g));
});

test('quiz rejects pools smaller than option count', () => {
  assert.throws(() => buildQuiz([1, 2], { count: 1, options: 4, key: String, rng: seededRng(1) }));
});

test('scoring rewards speed only when correct', () => {
  assert.equal(scoreAnswer(false, 0, 10000), 0);
  assert.equal(scoreAnswer(true, 0, 10000), 150);
  assert.equal(scoreAnswer(true, 10000, 10000), 100);
  assert.equal(scoreAnswer(true, 20000, 10000), 100);
});
