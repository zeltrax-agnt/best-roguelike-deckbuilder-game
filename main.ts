// MOONSOUP hand-in program (Node standard library only).
//
// The game is the static site under game/ — plain HTML, CSS and ES modules
// that play offline in a desktop browser. This program copies game/ and
// screenshots/ from beside itself into the output directory (/output in the
// grader, MAKEFUN_OUTPUT_DIR anywhere else) and writes dossier.json there
// with the vendored make.fun library, which is the summary the judge reads.
//
// Local check:  MAKEFUN_OUTPUT_DIR=/tmp/moonsoup-out node main.ts
// Play locally: node serve.ts   then open http://localhost:8080
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: at most 4 screenshots of 256 KiB each, a bounded game
// tree, and a dossier text budget the source outline must fit inside.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(name: string): void {
  const from = join(here, name);
  if (existsSync(from)) cpSync(from, join(out, name), { recursive: true });
}

mkdirSync(out, { recursive: true });
copyIntoOutput('game');
mkdirSync(join(out, 'screenshots'), { recursive: true });
copyIntoOutput('screenshots');

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`MOONSOUP handed in: game/, screenshots/ and dossier.json are in ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
