import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { en } from '../src/i18n/en.ts';
import { pl } from '../src/i18n/pl.ts';
import { slavicPlural } from '../src/i18n/plural.ts';
import { uk } from '../src/i18n/uk.ts';

const aircraft = JSON.parse(readFileSync(new URL('../src/data/aircraft.json', import.meta.url), 'utf8'));

/** Every leaf path with its kind, e.g. "compare.sees: function". */
function shape(obj: unknown, prefix = ''): string[] {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    return [`${prefix}: ${Array.isArray(obj) ? `array(${obj.length})` : typeof obj}`];
  }
  return Object.keys(obj)
    .sort()
    .flatMap((k) => shape((obj as Record<string, unknown>)[k], prefix ? `${prefix}.${k}` : k));
}

const withoutMissions = <T extends { mission: unknown }>(s: T) => ({ ...s, mission: undefined });

test('uk and pl have exactly the keys of en', () => {
  const ref = shape(withoutMissions(en));
  assert.deepEqual(shape(withoutMissions(uk)), ref);
  assert.deepEqual(shape(withoutMissions(pl)), ref);
});

test('no empty strings in any language', () => {
  for (const [name, s] of Object.entries({ en, uk, pl })) {
    const walk = (o: unknown, path: string): void => {
      if (typeof o === 'string') assert.ok(o.trim().length > 0, `${name}.${path} is empty`);
      else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, `${path}.${k}`);
    };
    walk(s, '');
  }
});

test('every preset loadout name in the dataset is translated', () => {
  const names = new Set<string>(
    aircraft.flatMap((a: { presetLoadouts: { missionName: string }[] }) => a.presetLoadouts.map((p) => p.missionName)),
  );
  for (const n of names) {
    assert.ok(uk.mission[n], `uk mission "${n}"`);
    assert.ok(pl.mission[n], `pl mission "${n}"`);
  }
});

test('Slavic plural forms', () => {
  const ukForms = { one: 'запис', few: 'записи', many: 'записів' };
  assert.equal(slavicPlural(1, ukForms), '1 запис');
  assert.equal(slavicPlural(3, ukForms), '3 записи');
  assert.equal(slavicPlural(11, ukForms), '11 записів');
  assert.equal(slavicPlural(16, ukForms), '16 записів');
  assert.equal(slavicPlural(21, ukForms), '21 запис');
  assert.equal(slavicPlural(22, ukForms), '22 записи');
  const plForms = { one: 'wpis', few: 'wpisy', many: 'wpisów' };
  assert.equal(slavicPlural(1, plForms, true), '1 wpis');
  assert.equal(slavicPlural(21, plForms, true), '21 wpisów');
  assert.equal(slavicPlural(24, plForms, true), '24 wpisy');
  assert.equal(slavicPlural(12, plForms, true), '12 wpisów');
});

test('catalog counters read naturally', () => {
  assert.equal(en.catalog.entries(1), '1 entry');
  assert.equal(en.catalog.entries(16), '16 entries');
  assert.equal(uk.catalog.entries(8), '8 записів');
  assert.equal(pl.catalog.entries(12), '12 wpisów');
});
