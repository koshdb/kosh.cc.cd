import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { getRouteSeoMeta, normalizeRoute, SITE_ROUTES } from '../routes.ts';
import { DATABASE_ENGINES } from './databaseEngines.ts';
import catalog from './catalog.json';

test('the marketplace routes have distinct canonical pages and metadata', () => {
  const titles = new Set<string>();
  for (const path of ['/marketplace', '/drivers', '/extensions'] as const) {
    assert.ok(SITE_ROUTES.includes(path));
    assert.equal(normalizeRoute(path + '/'), path);
    const meta = getRouteSeoMeta(path);
    assert.equal(meta.canonical, 'https://kosh.cc.cd' + path);
    assert.equal(meta.jsonLd['@type'], 'CollectionPage');
    titles.add(meta.title);
  }
  assert.equal(titles.size, 3);
});

test('catalog driver icons and theme previews have complete sources', () => {
  assert.deepEqual(new Set(catalog.drivers.map(d => d.icon)), new Set(DATABASE_ENGINES.map(e => e.id)));
  assert.equal(catalog.themes.length, 19);
  for (const theme of catalog.themes) {
    assert.equal(theme.swatches.length, 4);
    for (const color of theme.swatches) assert.match(color, /^#[\da-f]{6}$/i);
  }
});

test('SQL pack downloads match their manifest digests and have no executable entry point', () => {
  for (const pack of catalog.extensions) {
    assert.match(pack.id, /^[a-z0-9-]+$/);
    assert.equal(pack.path, '/catalog/' + pack.id + '/' + pack.sha256 + '/extension.toml');
    const file = readFileSync('public' + pack.path, 'utf8');
    assert.ok(file.includes('id = "' + pack.id + '"'));
    assert.doesNotMatch(file, /entry_script|entry_lua|executable|\[driver\]/);
    assert.equal(createHash('sha256').update(file).digest('hex'), pack.sha256);
  }
});

import { driverDownloads } from './driverDownloads.ts';
import release from './latestRelease.json';

test('each optional driver links only verified artifacts for all six targets', () => {
  for (const family of new Set(catalog.drivers.map(d => d.family))) {
    const files = driverDownloads(family);
    assert.equal(files.length, family === 'mysql' ? 0 : 6);
    for (const file of files) {
      assert.ok(file.url.endsWith('/v' + release.version + '/' + file.file));
      assert.equal(file.hash, (release.sha256 as Record<string,string>)[file.file]);
    }
  }
  assert.deepEqual(driverDownloads('../untrusted'), []);
});

test('theme files match the downloadable previews', () => {
  for (const pack of catalog.themePacks) {
    const bytes = readFileSync('public' + pack.path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), pack.sha256);
    const theme = JSON.parse(bytes.toString());
    assert.equal(theme.id, pack.id);
    assert.equal(theme.is_dark, pack.mode === 'dark');
  }
});
