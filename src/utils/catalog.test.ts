import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { getRouteSeoMeta, normalizeRoute, SITE_ROUTES } from '../routes.ts';
import { DATABASE_ENGINES } from './databaseEngines.ts';
import catalog from './catalog.json';
import { driversForRelease, driverPlatforms, includedFamily, validateDrivers } from './installerFiles.mjs';
import { driverDownloads } from './driverDownloads.ts';
import release from './latestRelease.json';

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

test('each optional driver links only verified artifacts for all six targets', () => {
  validateDrivers(release.version, catalog.drivers, release.sha256, release.driverSizes);
  for (const family of new Set(catalog.drivers.map(d => d.family))) {
    const files = driverDownloads(family);
    const optional = family !== includedFamily(release.version) && !(release.version === '0.6.2' && family === 's3');
    assert.equal(files.length, optional ? 6 : 0);
    for (const file of files) {
      assert.ok(file.url.endsWith('/v' + release.version + '/' + file.file));
      assert.equal(file.hash, (release.sha256 as Record<string,string>)[file.file]);
    }
  }
  assert.deepEqual(driverDownloads('../untrusted'), []);
});

test('0.6.3 requires nine optional driver families and six complete S3 artifacts', () => {
  const hashes: Record<string, string> = {};
  const sizes: Record<string, number> = {};
  const families = new Set(driversForRelease('0.6.3', catalog.drivers).map((d: {family: string}) => d.family));
  families.delete('mysql');
  for (const family of families) {
    for (const [, target] of driverPlatforms) {
      const file = 'kosh-driver-' + family + '-0.6.3-' + target;
      hashes[file] = 'a'.repeat(64);
      sizes[file] = 1;
    }
  }
  assert.equal(Object.keys(hashes).length, 54);
  const check = () => validateDrivers('0.6.3', catalog.drivers, hashes, sizes);
  assert.throws(check, /invalid driver index/);
  for (const [, target] of driverPlatforms) {
    hashes['kosh-drivers-0.6.3-' + target.replace(/\.exe$/, '') + '.json'] = 'b'.repeat(64);
  }
  check();
  const key = 'kosh-driver-s3-0.6.3-aarch64-pc-windows-msvc.exe';
  sizes[key] = 0;
  assert.throws(check, /invalid driver metadata for kosh-driver-s3/);
  sizes[key] = 1;
  delete hashes[key];
  assert.throws(check, /invalid driver metadata for kosh-driver-s3/);
  hashes[key] = 'f'.repeat(64);
  hashes['kosh-driver-other-0.6.3-unsigned'] = 'a'.repeat(64);
  assert.throws(check, /Unexpected driver/);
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

test('SQLite is bundled from 0.6.4 and MySQL uses one package for both engines', () => {
  assert.equal(includedFamily('0.6.3'), 'mysql');
  for (const version of ['0.6.4', '0.6.10', '0.7.0']) {
    assert.equal(includedFamily(version), 'sqlite');
    const hashes: Record<string, string> = {};
    const sizes: Record<string, number> = {};
    for (const [, target] of driverPlatforms) {
      hashes[`kosh-drivers-${version}-${target.replace(/\.exe$/, '')}.json`] = 'a'.repeat(64);
      for (const family of new Set(driversForRelease(version, catalog.drivers).map((d: {family: string}) => d.family))) {
        if (family === 'sqlite') continue;
        const file = `kosh-driver-${family}-${version}-${target}`;
        hashes[file] = 'b'.repeat(64);
        sizes[file] = 1024;
      }
    }
    validateDrivers(version, catalog.drivers, hashes, sizes);
    delete hashes[`kosh-driver-mysql-${version}-aarch64-apple-darwin`];
    assert.throws(() => validateDrivers(version, catalog.drivers, hashes, sizes));
  }
});

test('service packages appear only for complete releases from 0.6.5', () => {
  const drivers = driversForRelease('0.6.5', catalog.drivers);
  assert.deepEqual(driversForRelease('0.6.5', drivers), drivers);
  assert.equal(driversForRelease('0.6.4', drivers).length, 12);
  assert.equal(drivers.length, 15);
  const hashes: Record<string, string> = {};
  const sizes: Record<string, number> = {};
  for (const [, target] of driverPlatforms) {
    hashes['kosh-drivers-0.6.5-' + target.replace(/\.exe$/, '') + '.json'] = 'b'.repeat(64);
    for (const { family } of drivers) {
      if (family === 'sqlite') continue;
      const name = 'kosh-driver-' + family + '-0.6.5-' + target;
      hashes[name] = 'a'.repeat(64);
      sizes[name] = 1;
    }
  }
  assert.equal(Object.keys(sizes).length, 72);
  const check = () => validateDrivers('0.6.5', drivers, hashes, sizes);
  check();
  for (const id of ['rabbitmq', 'jenkins', 'kubernetes']) {
    const name = 'kosh-driver-' + id + '-0.6.5-x86_64-unknown-linux-gnu';
    delete sizes[name];
    assert.throws(check, /invalid driver metadata/);
    sizes[name] = 1;
  }
});
