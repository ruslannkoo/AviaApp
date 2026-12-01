// Multiple-choice question generation for the trainer. Pure and seedable.

export type Rng = () => number;

/** Small deterministic PRNG (mulberry32) for reproducible tests. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export interface Question<T> {
  answer: T;
  options: T[];
}

/**
 * Builds `count` questions with unique answers. Distractors prefer items in
 * the same group (e.g. category) so questions are not trivially easy.
 */
export function buildQuiz<T>(
  pool: readonly T[],
  opts: { count: number; options: number; key: (t: T) => string; group?: (t: T) => string; rng: Rng },
): Question<T>[] {
  const { count, options, key, group, rng } = opts;
  if (pool.length < options) throw new Error(`pool of ${pool.length} is too small for ${options} options`);
  const answers = shuffle(pool, rng).slice(0, Math.min(count, pool.length));
  return answers.map((answer) => {
    const others = pool.filter((p) => key(p) !== key(answer));
    const same = group ? shuffle(others.filter((o) => group(o) === group(answer)), rng) : [];
    const rest = shuffle(others.filter((o) => !same.includes(o)), rng);
    const distractors = [...same, ...rest].slice(0, options - 1);
    return { answer, options: shuffle([answer, ...distractors], rng) };
  });
}

/** Points for a correct answer: 100 base + up to 50 speed bonus. */
export function scoreAnswer(correct: boolean, msTaken: number, msLimit: number): number {
  if (!correct) return 0;
  const left = Math.max(0, msLimit - msTaken) / msLimit;
  return 100 + Math.round(50 * left);
}
