// Hand-in program for turkey-run-game-01 (Node 22, standard library only).
// It copies the offline game and its four real browser screenshots into the output
// directory, then writes the dossier the judge reads with the kit's unchanged library.
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader supplies /output; nothing here reads the network, the environment's
// secrets, git history or any file outside this repository.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(output, { recursive: true });
cpSync(join(here, 'game'), join(output, 'game'), { recursive: true });

mkdirSync(join(output, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(output, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(output, 'dossier.json'), dossier);
console.log(`Wrote ${output}/dossier.json (${dossier.byteLength} bytes)`);
