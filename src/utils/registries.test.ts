import assert from 'node:assert/strict';
import test from 'node:test';
import { installerFiles } from './installerFiles.mjs';
import { FLATPAK_RECIPE, RELEASE_BASE_URL, RELEASE_CATALOG, RELEASE_VERSION } from './osDetect.ts';
import { filterPackageRegistries, PACKAGE_REGISTRIES } from './registries.ts';

test('package registry directory includes all 12 distribution channels with HTTPS links', () => {
  assert.equal(PACKAGE_REGISTRIES.length, 12);
  for (const entry of PACKAGE_REGISTRIES) {
    assert.ok(entry.id, 'entry id required');
    if (entry.status === 'pr-open') assert.equal(entry.command, undefined);
    else assert.ok(entry.command?.trim(), `command missing for ${entry.id}`);
    assert.match(entry.primaryUrl, /^https:\/\//, `primaryUrl must be HTTPS for ${entry.id}`);
    for (const link of entry.secondaryLinks) {
      assert.match(link.url, /^https:\/\//, `secondary link must be HTTPS for ${entry.id}`);
    }
  }
});

test('filterPackageRegistries segments live channels and OS groups accurately', () => {
  const all = filterPackageRegistries('all');
  const live = filterPackageRegistries('live-only');
  const macos = filterPackageRegistries('macos');
  const windows = filterPackageRegistries('windows');
  const linux = filterPackageRegistries('linux');

  assert.equal(all.length, PACKAGE_REGISTRIES.length);
  assert.ok(live.every((e) => e.status === 'live'));
  assert.ok(live.some((e) => e.id === 'homebrew-tap'));
  assert.ok(live.some((e) => e.id === 'scoop-bucket'));
  assert.ok(macos.some((e) => e.id === 'homebrew-tap'));
  assert.ok(windows.some((e) => e.id === 'winget'));
  assert.ok(linux.some((e) => e.id === 'flathub'));
});

test('the importer requires every advertised package download', () => {
  const names = new Set<string>(Object.values(installerFiles(RELEASE_VERSION)));
  const urls = PACKAGE_REGISTRIES.flatMap(entry => [
    entry.primaryUrl, ...entry.secondaryLinks.map(link => link.url),
  ]);
  for (const url of urls) {
    if (!url.startsWith(RELEASE_BASE_URL + '/')) continue;
    const file = url.slice(RELEASE_BASE_URL.length + 1);
    if (file !== 'SHA256SUMS.txt') assert.ok(names.has(file), file);
  }
  for (const arch of ['aarch64', 'x86_64']) {
    assert.ok(names.has(`Kosh-${RELEASE_VERSION}-${arch}.msix`));
  }
});

test('both Flatpak instructions select the linked recipe before building', () => {
  const revision = FLATPAK_RECIPE.url.match(/\/tree\/([a-f0-9]{40})\//)?.[1];
  assert.ok(revision);
  const directory = PACKAGE_REGISTRIES.find(entry => entry.id === 'flathub');
  const picker = RELEASE_CATALOG.linux.packageManagers.find(entry => entry.id === 'flatpak');
  for (const entry of [directory, picker]) {
    assert.ok(entry?.command?.includes(`git checkout --detach ${revision} && flatpak-builder `));
  }
});

test('the Windows picker and live registry list agree on the approved Chocolatey package', () => {
  const picker = RELEASE_CATALOG.windows.packageManagers.find(entry => entry.id === 'chocolatey');
  const live = filterPackageRegistries('live-only');
  const directory = live.find(entry => entry.id === 'chocolatey');
  assert.ok(picker && directory);
  assert.equal(picker.status, 'Live');
  assert.equal(directory.command, 'choco install kosh');
  assert.equal(picker.command, directory.command);
  assert.equal(picker.registryUrl, directory.primaryUrl);
  assert.ok(!live.some(entry => entry.id === 'winget'));
});
