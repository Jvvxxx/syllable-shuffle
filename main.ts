// Syllable Shuffle — the hand-in program (Node 22, standard library only).
//
// The game itself is the static files under game/: game/index.html opens in
// desktop Chrome and plays with keyboard and mouse, no network, no build
// step. This program hands that game in: it copies game/ and screenshots/
// from beside this file into the output directory and writes
// dossier.json there, the summary the judge reads, using the vendored
// make.fun dossier library. The grader runs this file in a fresh container
// with no network; outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// To play the game locally instead, run `node serve.ts` and open
// http://localhost:8080.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// The gate's caps for this bounty (RULES.txt, "The gate"): the dossier text
// is capped, screenshots are at most 4 images of 256 KiB each, and game/ is
// at most 993 files and directories together and 48 MiB in all, with no path
// under it over 1000 bytes.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy the game and its screenshots into the output directory, then write
// the dossier buildDossier derives from them.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, CAPS));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  // buildDossier stops at the first thing it refuses; list the likely
  // causes as well, so a local run shows what to fix before submitting.
  console.error(refusalLines(outputDir).join('\n'));
  console.error(`main.ts: no dossier.json written: ${error.message}`);
  process.exitCode = 1;
}

// ---- what a refused entry usually trips over ---------------------------

function countTree(dir: string): { entries: number; bytes: number; longestPath: number } {
  let entries = 0;
  let bytes = 0;
  let longestPath = 0;
  const walk = (at: string, rel: string): void => {
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      entries += 1;
      longestPath = Math.max(longestPath, Buffer.byteLength(path));
      if (entry.isDirectory()) walk(join(at, entry.name), path);
      else if (entry.isFile()) bytes += lstatSync(join(at, entry.name)).size;
    }
  };
  walk(dir, '');
  return { entries, bytes, longestPath };
}

function refusalLines(dir: string): string[] {
  const lines: string[] = ['main.ts: buildDossier refuses this entry:'];
  const game = countTree(join(dir, 'game'));
  if (game.entries > (CAPS.game_max_files ?? Infinity)) {
    lines.push(`  game/ has ${game.entries} files and directories (max ${CAPS.game_max_files})`);
  }
  if (game.bytes > (CAPS.game_max_bytes ?? Infinity)) {
    lines.push(`  game/ files come to ${game.bytes} bytes (max ${CAPS.game_max_bytes})`);
  }
  if (game.longestPath > (CAPS.game_path_max_bytes ?? Infinity)) {
    lines.push(`  a path under game/ is ${game.longestPath} bytes (max ${CAPS.game_path_max_bytes})`);
  }
  if (!existsSync(join(dir, 'game', 'index.html'))) {
    lines.push('  game/index.html is missing (the page a browser opens, at game/\'s root)');
  }
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    lines.push('  screenshots/ is missing (it holds your PNG or JPEG screenshots, the first by name the cover)');
  } else {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
    if (shots.length === 0) lines.push('  screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > (CAPS.screenshots?.max ?? 4)) {
      lines.push(`  screenshots/ has ${shots.length} files (max ${CAPS.screenshots?.max})`);
    }
    for (const name of shots) {
      const bytes = lstatSync(join(shotsDir, name)).size;
      if (bytes > (CAPS.screenshots?.max_bytes ?? 262144)) {
        lines.push(`  screenshots/${name} is ${bytes} bytes (max ${CAPS.screenshots?.max_bytes})`);
      }
      const head = readFileSync(join(shotsDir, name)).subarray(0, 8);
      const png = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
      const jpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!png && !jpeg) lines.push(`  screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return lines;
}
