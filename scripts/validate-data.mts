// Validates src/data/*.json against schema rules. Run: npm run validate:data
import { readFileSync } from 'node:fs';
import { validateDataset } from '../src/data/validate.ts';

const load = (f: string) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8'));

const ds = {
  aircraft: load('aircraft.json'),
  weapons: load('weapons.json'),
  airDefense: load('air_defense.json'),
  rwrSignatures: load('rwr_signatures.json'),
};

const errors = validateDataset(ds);
if (errors.length) {
  console.error(`✖ ${errors.length} data error(s):\n` + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log(
  `✔ Data OK: ${ds.aircraft.length} aircraft, ${ds.weapons.length} weapons, ` +
    `${ds.airDefense.length} air defense systems, ${ds.rwrSignatures.length} RWR symbols`,
);
