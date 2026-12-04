export type TrainerModeId = 'specs' | 'rwr' | 'silhouette' | 'acoustic';

// Titles and descriptions are translated in src/i18n (trainer.modes).
export interface TrainerMode {
  id: TrainerModeId;
  /** free: always open · premium: Pro or rewarded unlock · pending: needs assets. */
  tier: 'free' | 'premium' | 'pending';
}

export const TRAINER_MODES: TrainerMode[] = [
  { id: 'specs', tier: 'free' },
  { id: 'rwr', tier: 'premium' },
  { id: 'silhouette', tier: 'pending' },
  { id: 'acoustic', tier: 'pending' },
];

export const QUESTIONS_PER_ROUND = 10;
export const SECONDS_PER_QUESTION = 15;
