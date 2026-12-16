// Twin Tales — spot-the-difference entry hand-in program.
//
// The playable game lives in game/index.html: one self-contained page with
// three hand-drawn canvas scenes (a garden, a harbour and a market). Each
// scene is shown as a pair of near-identical panels and the player clicks
// the spots that differ — seven in the garden, eight at the harbour, nine
// in the market. Found differences get a ring marker on both panels, the
// header counts what is left, and the run tracks elapsed time, mistakes
// and hints. Keyboard: H asks for a hint, R restarts the scene, Enter
// moves on from the title, level-clear and win screens. The page makes no
// network requests and loads no outside assets, so it plays offline in a
// desktop browser straight from the static files.
//
// This program is the hand-in step the grader runs. It copies game/ and
// screenshots/ from beside this file into the output directory and then
// writes dossier.json there with buildDossier from the vendored
// make.fun library, which is the summary the judge reads. The grader's
// output directory is /output; locally, MAKEFUN_OUTPUT_DIR stands in
// for it, for example:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// To play the game locally instead, run `node serve.ts` and open
// http://localhost:8080 in a browser.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// Directory holding this file, so the copy sources are found wherever
// the repository was unpacked and whatever the working directory is.
const here = fileURLToPath(new URL('.', import.meta.url));

// Where the hand-in goes: /output in the grader, overridden locally.
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition. text_max_bytes shapes the
// dossier bytes; the rest make buildDossier refuse an entry the scorer
// would refuse anyway: more than four screenshots or one over 256 KiB,
// more than 993 entries under game/, game files over 48 MiB in total,
// or a path under game/ longer than 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const source = join(here, name);
  const target = join(out, name);
  mkdirSync(target, { recursive: true });
  if (existsSync(source)) {
    cpSync(source, target, { recursive: true });
  }
}

function handIn(): void {
  mkdirSync(out, { recursive: true });
  copyTree('game');
  copyTree('screenshots');
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`Twin Tales handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) written to ${out}`);
}

try {
  handIn();
} catch (err) {
  if (err instanceof DossierError) {
    // A refusal names the first cap or rule the entry breaks; print it
    // plainly and exit non-zero so a local run shows what to fix.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
