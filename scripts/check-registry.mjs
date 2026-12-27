import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pin = readFileSync(join(root, 'registry.lock'), 'utf8');
assert.match(pin, /^(?!0{40})[0-9a-f]{40}\n$/, 'Expected one full lowercase commit in registry.lock');
const refresh = process.argv[2] === '--latest';
const revision = refresh
  ? execFileSync('gh', ['api', 'repos/koshdb/registry/commits/main', '--jq', '.sha'], {encoding: 'utf8'}).trim()
  : pin.trim();
assert.match(revision, /^(?!0{40})[0-9a-f]{40}$/);
if (refresh) {
  const result = JSON.parse(execFileSync('gh', ['api', 'repos/koshdb/registry/commits/' + revision + '/check-runs']));
  assert.ok(result.check_runs.some(run => run.name === 'validate' && run.head_sha === revision &&
    run.app.slug === 'github-actions' && run.conclusion === 'success'), 'Registry validation is pending or failed');
}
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
  if (!refresh) assert.ok(snapshot.equals(upstream), 'Website registry snapshot differs from the pinned upstream index');
  const { entries } = JSON.parse(upstream.toString());
  // Only read fixed official repositories and paths. Community entries are links.
  function officialFile(id, repo, path) {
    const listing = entries.find(entry => entry.id === 'koshdb/' + id);
    assert.equal(listing?.ownerId, 366121442, 'Missing or unexpected owner for ' + id);
    assert.equal(listing.repository, 'https://github.com/koshdb/' + repo);
    return readSource(repo, listing.revision, path);
  }
  const catalog = JSON.parse(readFileSync(join(root, 'src/utils/catalog.json'), 'utf8'));
  for (const id of ['sql-essentials', 'query-recipes']) {
    const manifest = officialFile(id, 'plugin-' + id, 'extension.toml');
    const digest = createHash('sha256').update(manifest).digest('hex');
    assert.equal(catalog.extensions.find(item => item.id === id)?.sha256, digest);
    assert.ok(readFileSync(join(root, 'public/catalog', id, digest, 'extension.toml')).equals(manifest));
  }
  const themes = officialFile('themes', 'package-themes', 'themes.json');
  assert.deepEqual(catalog.themes, JSON.parse(themes.toString()), 'Theme previews differ from the registered package');
  for (const id of ['estuary', 'glacier']) {
    const theme = officialFile('themes', 'package-themes', 'extras/' + id + '/theme.json');
    assert.equal(catalog.themePacks.find(item => item.id === id)?.sha256, createHash('sha256').update(theme).digest('hex'));
  }
  if (refresh) {
    writeFileSync(join(root, 'registry.lock'), revision + '\n');
    writeFileSync(join(root, 'src/utils/registry.json'), upstream);
  }
  console.log('Verified registry, snippets and themes at', revision);
} finally {
  rmSync(dir, { recursive: true });
}
