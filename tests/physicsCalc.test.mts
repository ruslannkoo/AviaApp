import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { analyzeDuel, detectionRangeKm, longestAam } from '../src/utils/physicsCalc.ts';

const load = (f: string) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8'));
const aircraft = load('aircraft.json');
const weapons = new Map(load('weapons.json').map((w: { id: string }) => [w.id, w]));
const getWeapon = (id: string) => weapons.get(id) as never;
const ac = (id: string) => aircraft.find((a: { id: string }) => a.id === id);

const close = (x: number, y: number, eps = 0.01) => assert.ok(Math.abs(x - y) < eps, `${x} ≉ ${y}`);

test('detection range equals the rating against a 3 m² target', () => {
  close(detectionRangeKm(100, 3), 100);
});

test('16× smaller RCS halves detection range (fourth-root law)', () => {
  close(detectionRangeKm(100, 3 / 16), 50);
  close(detectionRangeKm(100, 48), 200);
});

test('no radar or invalid RCS gives zero range', () => {
  assert.equal(detectionRangeKm(0, 3), 0);
  assert.equal(detectionRangeKm(100, 0), 0);
});

test('longestAam picks the longest-range air-to-air missile only', () => {
  assert.equal(longestAam(ac('su-35s'), getWeapon)?.id, 'r-37m');
  assert.equal(longestAam(ac('f-16v'), getWeapon)?.id, 'aim-120d'); // HARM/JASSM are not AAMs
  assert.equal(longestAam(ac('tb2'), getWeapon), undefined);
});

test('stealth fighter gets first look against a 4th-gen fighter', () => {
  const d = analyzeDuel(ac('f-22a'), ac('mig-29'), getWeapon);
  assert.equal(d.firstLook, 'a');
  assert.ok(d.a.detectsAtKm > d.b.detectsAtKm * 3);
  // first shot is capped by missile range
  assert.ok(d.a.firstShotKm <= 160);
});

test('first shot is limited by the shorter of detection and missile range', () => {
  const d = analyzeDuel(ac('su-35s'), ac('f-15ex'), getWeapon);
  close(d.a.firstShotKm, Math.min(d.a.detectsAtKm, 300));
});

test('aircraft without radar or missiles cannot take a shot', () => {
  const d = analyzeDuel(ac('tb2'), ac('shahed-136'), getWeapon);
  assert.equal(d.firstLook, 'none');
  assert.equal(d.firstShot, 'none');
});

test('mirror duel is a tie', () => {
  const d = analyzeDuel(ac('rafale'), ac('rafale'), getWeapon);
  assert.equal(d.firstLook, 'tie');
  assert.equal(d.firstShot, 'tie');
});
