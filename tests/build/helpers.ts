import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dirname, '../..');
const temp = mkdtempSync(join(tmpdir(), 'portfolio-test-'));
process.on('exit', () => rmSync(temp, { recursive: true, force: true }));

let count = 0;

/** Copies a fixture to a temporary folder that the test can change. */
export function copyFixture(name: string): string {
  const dir = join(temp, `content-${++count}`);
  cpSync(join(root, 'tests/fixtures', name), dir, { recursive: true });
  return dir;
}

/** Builds the website from a content folder into its own output folder. */
export function build(contentDir: string) {
  const id = ++count;
  const outDir = join(temp, `out-${id}`);
  const result = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build'], {
    cwd: root,
    encoding: 'utf8',
    env: {
      ...process.env,
      CONTENT_DIR: contentDir,
      OUT_DIR: outDir,
      CACHE_DIR: join(temp, `cache-${id}`),
      ASTRO_TELEMETRY_DISABLED: '1',
      NO_COLOR: '1',
      FORCE_COLOR: '0',
    },
  });
  return { ok: result.status === 0, log: result.stdout + result.stderr, outDir };
}

/** All files below a folder, as paths relative to it. */
export function listFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1));
}
