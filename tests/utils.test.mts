import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { summarizeLoadout } from '../src/utils/loadout.ts';
import { filterAircraft, matchesQuery, normalize } from '../src/utils/search.ts';
import { formatAltitude, formatDistance, formatLength, formatMach, formatMass, formatRcs, groupDigits } from '../src/utils/units.ts';

const load = (f: string) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8'));
const aircraft = load('aircraft.json');
const weapons = load('weapons.json');

test('groupDigits', () => {
  assert.equal(groupDigits(1234567), '1,234,567');
  assert.equal(groupDigits(999), '999');
  assert.equal(groupDigits(-1500.25, 1), '-1,500.3');
});

test('unit formatting converts imperial values', () => {
  assert.equal(formatLength(15.06, 'metric'), '15.1 m');
  assert.equal(formatLength(10, 'imperial'), '32.8 ft');
  assert.equal(formatDistance(100, 'imperial'), '62 mi');
  assert.equal(formatDistance(5.5, 'metric'), '5.5 km');
  assert.equal(formatMass(1000, 'imperial'), '2,205 lb');
  assert.equal(formatAltitude(15240, 'imperial'), '50,000 ft');
  assert.equal(formatRcs(0.0001), '0.0001 m²');
  assert.equal(formatRcs(1.2), '1.2 m²');
  assert.equal(formatRcs(0.5), '0.50 m²');
  assert.equal(formatMach(2), 'M 2.0');
  assert.equal(formatMach(0.39), 'M 0.39');
});

test('normalize makes punctuation and case irrelevant', () => {
  assert.equal(normalize('F/A-18E/F'), 'fa18ef');
  assert.equal(normalize('Су-35С'), 'су35с');
});

test('search matches name, NATO code and manufacturer', () => {
  const su35 = aircraft.find((a: { id: string }) => a.id === 'su-35s');
  assert.ok(matchesQuery(su35, 'flanker'));
  assert.ok(matchesQuery(su35, 'su35'));
  assert.ok(matchesQuery(su35, 'SUKHOI'));
  assert.ok(!matchesQuery(su35, 'rafale'));
});

test('category filter groups UAVs', () => {
  const uavs = filterAircraft(aircraft, '', 'uav');
  assert.deepEqual(uavs.map((a: { id: string }) => a.id).sort(), ['mq-9a', 'rq-4b', 'shahed-136', 'tb2']);
  assert.equal(filterAircraft(aircraft, 'f-16', 'uav').length, 0);
});

test('loadout summary sums weights and counts per weapon', () => {
  const byId = new Map(weapons.map((w: { id: string }) => [w.id, w]));
  const s = summarizeLoadout({ maxPayloadKg: 500 }, { 3: 'aim-120d', 1: 'aim-9x', 2: 'aim-120d' }, (id) => byId.get(id) as never);
  assert.equal(s.totalKg, 85 + 161 * 2);
  assert.deepEqual(s.counts, [
    { weaponId: 'aim-9x', count: 1 },
    { weaponId: 'aim-120d', count: 2 },
  ]);
  assert.equal(s.overweight, false);
  assert.equal(summarizeLoadout({ maxPayloadKg: 100 }, { 1: 'aim-120d' }, (id) => byId.get(id) as never).overweight, true);
});

test('every preset loadout in the dataset is within max payload', () => {
  const byId = new Map(weapons.map((w: { id: string }) => [w.id, w]));
  for (const a of aircraft) {
    for (const p of a.presetLoadouts) {
      const s = summarizeLoadout(a, p.pylons, (id) => byId.get(id) as never);
      assert.ok(!s.overweight, `${a.id} "${p.missionName}" is ${s.totalKg} kg > ${a.maxPayloadKg} kg`);
    }
  }
});
