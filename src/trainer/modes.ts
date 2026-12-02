export type TrainerModeId = 'specs' | 'rwr' | 'silhouette' | 'acoustic';

export interface TrainerMode {
  id: TrainerModeId;
  title: string;
  description: string;
  /** free: always open · premium: Pro or rewarded unlock · pending: needs assets. */
  tier: 'free' | 'premium' | 'pending';
  pendingNote?: string;
}

export const TRAINER_MODES: TrainerMode[] = [
  {
    id: 'specs',
    title: 'Spec clues',
    description: 'Identify the aircraft from an intel card: origin, first flight, radar, speed, span.',
    tier: 'free',
  },
  {
    id: 'rwr',
    title: 'RWR threat ID',
    description: 'Name the emitter from its symbol on the warning scope and its tone.',
    tier: 'premium',
  },
  {
    id: 'silhouette',
    title: 'Silhouettes',
    description: 'Recognise aircraft from top, front and side views against the clock.',
    tier: 'pending',
    pendingNote: 'Arrives with silhouette artwork.',
  },
  {
    id: 'acoustic',
    title: 'Acoustic ID',
    description: 'Identify aircraft and drones by their sound.',
    tier: 'pending',
    pendingNote: 'Arrives with audio recordings.',
  },
];

export const QUESTIONS_PER_ROUND = 10;
export const SECONDS_PER_QUESTION = 15;
