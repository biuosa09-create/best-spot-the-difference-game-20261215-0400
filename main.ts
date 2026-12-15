// Twin Gallery — the program that hands the entry in (Node 22, standard
// library only). The game is this directory's game/ folder: plain static
// files a desktop browser loads offline, no library and no network request.
// This copies game/ and screenshots/ beside this file into /output and
// writes /output/dossier.json, the summary the judge reads, with the
// vendored make.fun library.
//
// The grader's /output is a mount point and the program may run twice into
// it, so the output directory itself is never removed: only the named
// entries this program owns (game/, screenshots/, dossier.json) are cleared
// and recopied, and a read-only first copy is made writable before removal.
//
// Serve the game locally with `node serve.ts`, then open
// http://localhost:8080. Outside the grader's container,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from 'node:crypto';
import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: at most 4 screenshots of 256 KiB each, the game tree
// within its file/byte budgets. buildDossier refuses an entry over any of
// them; a local run is where that refusal is read before submitting.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Make a copied tree removable again, best effort: a previous run's output
 *  may have been left read-only, and unlinking needs writable directories. */
function makeWritable(path: string): void {
  try {
    const stat = lstatSync(path);
    chmodSync(path, stat.isDirectory() ? 0o755 : 0o644);
    if (stat.isDirectory()) {
      for (const entry of readdirSync(path)) makeWritable(join(path, entry));
    }
  } catch {
    // Already gone or not ours to chmod: the removal below reports honestly.
  }
}

/** Clear one named entry inside the output directory — never the directory
 *  itself, which is the grader's mount point. */
function clearEntry(name: string): void {
  const path = join(out, name);
  if (!existsSync(path)) return;
  makeWritable(path);
  rmSync(path, { recursive: true, force: true });
}

mkdirSync(out, { recursive: true });
for (const name of ['game', 'screenshots', 'dossier.json']) clearEntry(name);
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

/** Pre-flight the screenshots before the dossier is built, so a local run
 *  says plainly which image breaks which cap instead of leaving the first
 *  refusal to speak for all of them: 3 or 4 images, each a PNG or JPEG of
 *  at most 256 KiB, the first by name the cover. */
function screenshotProblems(): string[] {
  const dir = join(out, 'screenshots');
  const names = readdirSync(dir)
    .filter((name) => !name.startsWith('.') && lstatSync(join(dir, name)).isFile())
    .sort();
  const problems: string[] = [];
  if (names.length < 3 || names.length > 4) {
    problems.push(`screenshots/ holds ${names.length} images (the entry needs 3 or 4)`);
  }
  for (const name of names) {
    const path = join(dir, name);
    const bytes = statSync(path).size;
    if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes (max 262144)`);
    const head = readFileSync(path).subarray(0, 8);
    const isPng = head.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
  }
  return problems;
}

const problems = screenshotProblems();
if (problems.length > 0) {
  for (const problem of problems) console.error(`main.ts: ${problem}`);
  process.exitCode = 1;
} else {
  try {
    const dossier = buildDossier(out, caps);
    writeFileSync(join(out, 'dossier.json'), dossier);
    const digest = createHash('sha256').update(dossier).digest('hex');
    console.error(`main.ts: dossier.json written (${Buffer.byteLength(dossier)} bytes, sha256 ${digest})`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}
