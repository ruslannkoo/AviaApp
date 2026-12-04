import type { Lang } from '@/data/schema';
import { useAppStore } from '@/store/useAppStore';

import { en, type Strings } from './en';
import { pl } from './pl';
import { uk } from './uk';

export type { Strings };

export const STRINGS: Record<Lang, Strings> = { en, uk, pl };

/** Interface strings for the language chosen in Settings. */
export function useT(): Strings {
  return STRINGS[useAppStore((s) => s.lang)];
}

/** Translated preset loadout name; names without a translation are shown as is. */
export const missionName = (t: Strings, name: string) => t.mission[name] ?? name;
