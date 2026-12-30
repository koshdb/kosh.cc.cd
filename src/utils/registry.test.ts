import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import catalog from './catalog.json';
import { services } from './installerFiles.mjs';
import snapshot from './registry.json';
import {
  PERMISSION_LABELS, SOURCE_REPOSITORIES, isOfficialEntry, matchesSource, sourceCommit, type RegistryIndex,
} from './registry.ts';

const index = snapshot as RegistryIndex;
const official = index.entries.filter(isOfficialEntry);

test('the website pins a sorted source snapshot with stable namespaces and read-only links', () => {
  assert.match(readFileSync('registry.lock', 'utf8'), /^(?!0{40})[a-f0-9]{40}\n$/);
  assert.equal(index.schemaVersion, 1);
  const ids = index.entries.map(entry => entry.id);
  assert.deepEqual(ids, [...new Set(ids)].sort());
  const owners = new Map<string, number>();
  const names = new Map<number, string>();
  for (const entry of index.entries) {
    assert.deepEqual(Object.keys(entry).sort(), ['id', 'kind', 'name', 'ownerId', 'permissions', 'repository', 'revision', 'version']);
    assert.match(entry.id, /^[a-z0-9-]+\/[a-z0-9-]+$/);
    assert.match(entry.version, /^\d+\.\d+\.\d+$/);
    assert.ok(Object.hasOwn(SOURCE_REPOSITORIES, entry.kind));
    assert.equal(new Set(entry.permissions).size, entry.permissions.length);
    for (const value of entry.permissions) assert.ok(Object.hasOwn(PERMISSION_LABELS, value));
    const owner = entry.id.split('/')[0];
    assert.ok(Number.isSafeInteger(entry.ownerId) && entry.ownerId > 0);
    assert.equal(owners.get(owner) ?? entry.ownerId, entry.ownerId);
    assert.equal(names.get(entry.ownerId) ?? owner, owner);
    owners.set(owner, entry.ownerId);
    names.set(entry.ownerId, owner);
    assert.equal(isOfficialEntry(entry), owner === 'koshdb');
    assert.equal(sourceCommit(entry), entry.repository + '/commit/' + entry.revision);
  }
});

test('official sources cover each catalog family and every snippet pack', () => {
  const drivers = official.filter(entry => entry.kind === 'driver');
  const families = new Set(catalog.drivers.map(driver => 'koshdb/' + driver.family));
  // Source registrations can arrive ahead of a release. All downloads must have sources.
  for (const id of families) assert.ok(drivers.some(driver => driver.id === id), id);
  for (const { id } of drivers) {
    assert.ok(families.has(id) || Object.hasOwn(services, id.slice('koshdb/'.length)), id);
  }
  for (const driver of drivers) {
    assert.ok(driver.permissions.includes('database'));
    assert.ok(driver.permissions.includes('native-code'));
  }
  const s3 = drivers.find(driver => driver.id === 'koshdb/s3');
  assert.equal(s3?.repository, 'https://github.com/koshdb/driver-s3');
  assert.deepEqual(new Set(s3.permissions), new Set(['native-code', 'database', 'network']));
  for (const pack of catalog.extensions) {
    const plugin = official.find(entry => entry.kind === 'plugin' && entry.id === 'koshdb/' + pack.id);
    assert.equal(plugin?.version, pack.version);
    assert.deepEqual(plugin.permissions, []);
  }
  const themes = official.find(entry => entry.kind === 'package' && entry.id === 'koshdb/themes');
  assert.deepEqual(themes?.permissions, []);
});

test('source searches match permission labels and keys', () => {
  for (const [key, label] of Object.entries(PERMISSION_LABELS)) {
    const byKey = index.entries.filter(entry => matchesSource(entry, key));
    const byLabel = index.entries.filter(entry => matchesSource(entry, ' ' + label.toUpperCase() + ' '));
    assert.deepEqual(byLabel, byKey);
    if (key.includes('-')) assert.ok(byLabel.length > 0);
  }
  assert.equal(matchesSource(official[0], 'no-such-permission'), false);
});

test('a matching display name cannot impersonate a Kosh repository or replace a pinned commit', () => {
  const driver = official.find(entry => entry.kind === 'driver')!;
  const community = { ...driver, ownerId: 1, id: 'example/tools', repository: 'https://github.com/example/tools' };
  assert.equal(isOfficialEntry(community), false);
  assert.equal(isOfficialEntry({ ...driver, ownerId: 1 }), false);
  assert.equal(isOfficialEntry({ ...driver, kind: 'plugin' }), false);
  assert.equal(sourceCommit(community), community.repository + '/commit/' + driver.revision);
  for (const repository of ['https://github.com.evil.invalid/example/tools', 'https://github.com/koshdb/tools', 'javascript:alert(1)']) {
    assert.throws(() => sourceCommit({ ...community, repository }));
  }
  for (const revision of ['main', '0'.repeat(40), driver.revision + '/releases']) {
    assert.throws(() => sourceCommit({ ...driver, revision }));
  }
});
