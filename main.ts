// Hand-in program for Turkey Trot: Breakout (Node 22, standard library only).
// The deliverable is the static game under game/ and the four browser renders
// under screenshots/. This program copies both to the output directory and
// writes the dossier the competition's own library builds from those bytes.
// It uses only Node's standard library and writes the same bytes on every run.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(output, { recursive: true });
cpSync(join(here, 'game'), join(output, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(output, 'screenshots'), { recursive: true });

const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

writeFileSync(join(output, 'dossier.json'), dossier);
// A short log makes a local run's destination and dossier size easy to verify.
console.log(`Packed ${dossier.length} dossier bytes into ${output}`);
