import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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
  function readSource(repo, commit, file) {
    assert.match(commit, /^(?!0{40})[0-9a-f]{40}$/);
    git('-c', 'http.followRedirects=false', 'fetch', '--quiet', '--depth=1', '--no-tags',
      '--no-recurse-submodules', 'https://github.com/koshdb/' + repo + '.git', commit);
    assert.equal(git('rev-parse', 'FETCH_HEAD^{commit}').toString().trim(), commit);
    return git('cat-file', 'blob', commit + ':' + file);
  }

  const upstream = readSource('registry', revision, 'index.json');
  assert.ok(snapshot.equals(upstream), 'Website registry snapshot differs from the pinned upstream index');
  const { entries } = JSON.parse(upstream.toString());
  // Only read fixed official repositories and paths. Community entries are links.
  function officialFile(id, repo, path) {
    const listing = entries.find(entry => entry.id === 'koshdb/' + id);
    assert.equal(listing?.ownerId, 366121442, 'Missing or unexpected owner for ' + id);
    assert.equal(listing.repository, 'https://github.com/koshdb/' + repo);
    return readSource(repo, listing.revision, path);
  }
  const snippets = officialFile('sql-essentials', 'plugins', 'plugins/sql-essentials/extension.toml');
  const digest = createHash('sha256').update(snippets).digest('hex');
  assert.ok(readFileSync(join(root, 'public/catalog/sql-essentials', digest, 'extension.toml')).equals(snippets),
    'SQL Essentials differs from the registered plugin');
  const themes = officialFile('themes', 'packages', 'catalog/themes.json');
  const catalog = JSON.parse(readFileSync(join(root, 'src/utils/catalog.json'), 'utf8'));
  assert.deepEqual(catalog.themes, JSON.parse(themes.toString()), 'Theme previews differ from the registered package');
  console.log('Verified registry, SQL Essentials and theme catalog at', revision);
} finally {
  rmSync(dir, { recursive: true });
}
