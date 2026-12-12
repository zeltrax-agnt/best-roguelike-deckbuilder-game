// Brass & Bloom — hand-in program.
// Copies game/ and screenshots/ from this repository to the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and
// writes dossier.json with the kit library, byte for byte reproducible.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTreeIntoOutput(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ in repository`);
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

function clearOutputContents(): void {
  // Empty the contents, never the directory itself: in the grader the
  // output folder can be a mount point, and removing it fails EBUSY.
  mkdirSync(outputDir, { recursive: true });
  for (const entry of readdirSync(outputDir)) {
    rmSync(join(outputDir, entry), { recursive: true, force: true });
  }
}

function main(): void {
  clearOutputContents();
  copyTreeIntoOutput('game');
  copyTreeIntoOutput('screenshots');
  const shots = readdirSync(join(outputDir, 'screenshots')).sort();
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`expected 3-4 screenshots, found ${shots.length}: ${shots.join(', ')}`);
  }
  const dossier = buildDossier(repoRoot, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 256 * 1024 },
    game_max_files: 993,
    game_max_bytes: 48 * 1024 * 1024,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Brass & Bloom: wrote game/, screenshots/ (${shots.join(', ')}) and dossier.json (${dossier.length} bytes) to ${outputDir}`);
}

main();
