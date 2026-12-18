import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pin = readFileSync(join(root, 'registry.lock'), 'utf8');
assert.match(pin, /^(?!0{40})[0-9a-f]{40}\n$/, 'Expected one full lowercase commit in registry.lock');
const revision = pin.trim();
const snapshot = readFileSync(join(root, 'src/utils/registry.json'));
const dir = mkdtempSync(join(root, '.registry-check-'));
try {
  // Fetch only the pinned source tree. Do not check out or execute upstream code.
  const git = (...args) => execFileSync('git', args, {
    cwd: dir,
    env: {
      PATH: process.env.PATH, HOME: dir, GIT_CONFIG_NOSYSTEM: '1',
      GIT_CONFIG_GLOBAL: '/dev/null', GIT_TERMINAL_PROMPT: '0', GIT_ALLOW_PROTOCOL: 'https',
    },
    maxBuffer: 32 * 1024 * 1024,
  });
  git('init', '--quiet', '--bare');
  git('-c', 'http.followRedirects=false', 'fetch', '--quiet', '--depth=1', '--no-tags',
    '--no-recurse-submodules', 'https://github.com/koshdb/registry.git', revision);
  assert.equal(git('rev-parse', 'FETCH_HEAD^{commit}').toString().trim(), revision);
  const upstream = git('cat-file', 'blob', revision + ':index.json');
  assert.ok(snapshot.equals(upstream), 'Website registry snapshot differs from the pinned upstream index');
  console.log('Verified registry snapshot at', revision);
} finally {
  rmSync(dir, { recursive: true });
}
